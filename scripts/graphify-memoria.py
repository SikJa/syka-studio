# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.
"""Syka's Graphify worker for the person's memory vault (the vault profile of graphify-runtime.py).

    python -I -X utf8 graphify-memoria.py --vault <dir> --out <dir> [--watch] [--parent-stdin] [--once]

Reads only the vault's .md notes (no dot folders, links or junctions; at most 5000 notes of 1 MB) and
writes only in --out: vault-graph.json, the compact artifact the host reads (pages, typed page edges,
page communities, hubs, orphans, broken links, duplicate rules, heading lines), and status.json.
Local AST only: no network, LLM or API key. One OS lock per --out. A full build at start; after it,
a change re-extracts only the changed notes and those whose links it re-resolves.
"""
from __future__ import annotations

import argparse
import contextlib
import hashlib
import io
import json
import os
import re
import sys
import threading
import time
import unicodedata
import uuid
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

SCHEMA = 1
PIPELINE_VERSION = 1
MAX_FILES = 5000
MAX_FILE_BYTES = 1_000_000
MAX_DEPTH = 6
RECLUSTER_AFTER = 50
HEARTBEAT = 15.
NO_ORPHAN_TYPES = {'mapa', 'indice', 'diario', 'idea', 'bandeja'}
RULE_NOTE_TYPES = {'regla', 'correccion', 'preferencia'}  # a whole note that is one rule; others keep theirs under 'Reglas'
_ITEM = re.compile(r'^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.*)$')
_TRAILER = re.compile(r'\s*(?:\(\d{4}-\d{2}-\d{2}\))?\s*(?:\^[\w-]+)?\s*$')


def now():
    return datetime.now(timezone.utc).isoformat()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def fold(text):
    text = unicodedata.normalize('NFKD', text.lower())
    return ''.join(c for c in text if not unicodedata.combining(c))


def atomic(path: Path, value):
    """Same publication as graphify-runtime.py: temp file, fsync, replace (retrying a reader's open handle)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(path.name + '.' + uuid.uuid4().hex + '.tmp')
    try:
        with temp.open('w', encoding='utf-8', newline='\n') as stream:
            json.dump(value, stream, ensure_ascii=False, separators=(',', ':'))
            stream.flush()
            os.fsync(stream.fileno())
        for attempt in range(8):
            try:
                os.replace(temp, path)
                break
            except PermissionError:
                if attempt == 7:
                    raise
                time.sleep(.03 * (attempt + 1))
    finally:
        temp.unlink(missing_ok=True)


class Lock:
    """Kernel releases this on crash. Never delete/recreate the lock inode (as in graphify-runtime.py)."""
    def __init__(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.stream = path.open('a+b')
        self.stream.seek(0, 2)
        if self.stream.tell() == 0:
            self.stream.write(b'0')
            self.stream.flush()
        self.stream.seek(0)
        try:
            if os.name == 'nt':
                import msvcrt
                msvcrt.locking(self.stream.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(self.stream, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            self.stream.close()
            raise

    def close(self):
        self.stream.close()


def rule_units(text):
    """Rule-sized pieces of a note (each list item, each paragraph): line, text, 4-word shingles and whether
    they sit under a "Regla"/"Reglas" heading. Code and comments are skipped."""
    text = re.sub(r'<!--.*?-->', lambda m: '\n' * m.group(0).count('\n'), text, flags=re.S)
    lines = text.splitlines()
    start = 0
    if lines and lines[0].strip() == '---':
        start = next((i + 1 for i in range(1, min(len(lines), 200)) if lines[i].strip() in ('---', '...')), 0)
    units, buffer, first, fence, ruled = [], [], 0, False, False

    def add(line, raw):
        clean = re.sub(r'\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]', lambda m: m.group(2) or m.group(1), _TRAILER.sub('', raw))
        words = re.findall(r'\w+', fold(clean))
        prose = re.findall(r'\w+', re.sub(r'\[\[[^\]]*\]\]|\]\([^)]*\)', '', raw))
        if len(words) >= 6 and len(prose) >= 4:  # a line that is only a [[link]] is navigation, not a rule
            units.append((line, clean.strip()[:160], {' '.join(words[i:i + 4]) for i in range(len(words) - 3)}, ruled))
    for i in range(start, len(lines) + 1):
        raw = lines[i] if i < len(lines) else ''
        toggle = raw.strip().startswith(('```', '~~~'))
        fence = fence != toggle
        heading = None if fence or toggle else re.match(r'^#{1,6}\s+(.*?)\s*#*\s*$', raw.lstrip())
        item = None if fence or toggle or heading else _ITEM.match(raw)
        if fence or toggle or not raw.strip() or heading or item:
            if buffer:
                add(first, ' '.join(buffer))
            buffer = []
            if heading:
                ruled = bool(re.match(r'^reglas?$', fold(heading.group(1))))
            if item:
                add(i + 1, item.group(1))
            continue
        if not buffer:
            first = i + 1
        buffer.append(raw.strip())
    return units


class Worker:
    def __init__(self, vault: Path, out: Path):
        self.vault, self.out = vault, out
        self.notes = {}          # rel -> (stamp, sha | None, text)
        self.units = {}          # sha -> rule units
        self.published = None    # stamps of the published generation
        self.files = {}          # rel -> sha of the published generation
        self.nodes, self.edges = [], []
        self.membership = {}     # page/tag node id -> community
        self.pending_recluster = 0
        self.degraded = None
        self.status = {'state': 'checking', 'pid': os.getpid(), 'vault': str(vault), 'error': None}
        self.reported = 0.
        try:  # the previous run's communities, so their ids survive a restart
            state = json.loads((out / '.runtime' / 'state.json').read_text(encoding='utf-8'))
            self.previous = state['membership'] if state.get('vaultRoot') == str(vault) and isinstance(state.get('membership'), dict) else {}
        except (OSError, ValueError, KeyError):
            self.previous = {}

    def setup(self):
        os.environ.pop('GRAPHIFY_OUT', None)  # anything Graphify writes stays under --out, never next to the vault
        from importlib.metadata import version
        import networkx
        import graphify.extract as gx
        from graphify.cluster import cluster, remap_communities_to_previous
        self.nx, self.gx, self.cluster, self.remap = networkx, gx, cluster, remap_communities_to_previous
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        sys.dont_write_bytecode = True  # nothing is written next to the scripts (read-only app resources)
        try:
            import graphify_memoria_extractor as plugin
        finally:
            sys.dont_write_bytecode = False
        try:
            plugin.install()
            ok, why = plugin.self_test(self.out / '.runtime')
        except Exception as error:
            ok, why = False, f'no se pudo instalar el extractor: {type(error).__name__}: {error}'[:300]
        if not ok:
            plugin.uninstall()
            self.degraded = why
            print('Graphify (memoria): ' + why + '; se usa el extractor de Graphify sin el agregado de Syka.', file=sys.stderr, flush=True)
        self.extractor = f"graphifyy/{version('graphifyy')}+" + ('degraded' if self.degraded else f'syka-memoria/{plugin.VERSION}')

    def report(self, state, force=False, **extra):
        changed = state != self.status.get('state') or any(self.status.get(k) != v for k, v in extra.items())
        if not (force or changed or time.monotonic() - self.reported > HEARTBEAT):
            return
        if state != 'error':
            self.status.pop('retryAfterSeconds', None)
        self.status.update(state=state, checkedAt=now(), degraded=self.degraded, **extra)
        atomic(self.out / 'status.json', self.status)
        self.reported = time.monotonic()

    def scan(self):
        if not self.vault.is_dir():
            raise FileNotFoundError(f'No existe la carpeta de la memoria: {self.vault}')
        stamps = {}

        def walk(folder, prefix, depth):
            with os.scandir(folder) as entries:
                for entry in entries:
                    if entry.name.startswith('.') or entry.is_symlink() or getattr(entry, 'is_junction', lambda: False)():
                        continue
                    if entry.is_dir(follow_symlinks=False):
                        if depth < MAX_DEPTH:
                            walk(entry.path, prefix + entry.name + '/', depth + 1)
                    elif entry.name.lower().endswith('.md') and entry.is_file(follow_symlinks=False):
                        info = entry.stat(follow_symlinks=False)
                        if info.st_size <= MAX_FILE_BYTES:
                            stamps[prefix + entry.name] = (info.st_mtime_ns, info.st_size)
                            if len(stamps) > MAX_FILES:
                                raise ValueError(f'La memoria tiene más de {MAX_FILES} notas; el grafo no se arma para no frenar la app.')
        walk(str(self.vault), '', 0)
        return stamps

    def hashes(self, stamps):
        files = {}
        for rel, stamp in stamps.items():
            cached = self.notes.get(rel)
            if not cached or cached[0] != stamp:
                data = (self.vault / rel).read_bytes()  # a note locked mid-save raises: retried after the backoff
                cached = (stamp, None, '') if b'\0' in data else (stamp, sha(data), data.decode('utf-8', errors='replace'))
                self.notes[rel] = cached
            if cached[1]:
                files[rel] = cached[1]
        self.notes = {k: v for k, v in self.notes.items() if k in stamps}
        return files

    def dependents(self, moved, files):
        """Notes whose links resolve differently because `moved` notes appeared or disappeared."""
        if not moved:
            return set()
        if len(moved) > 500:
            return set(files)
        names = sorted({unicodedata.normalize('NFC', Path(rel).stem).lower() for rel in moved})
        wiki = '|'.join(re.escape(n) for n in names)
        link = '|'.join('(?: |%20)'.join(re.escape(part) for part in n.split(' ')) for n in names)
        pattern = re.compile(r'\[\[(?:[^\]|#^\n]*/)?(?:' + wiki + r')(?:\.md)?\s*[\]|#^\\]|\]\(\s*<?[^)\n]*?(?:' + link + r')\.md')
        found = {rel for rel in files if pattern.search(unicodedata.normalize('NFC', self.notes[rel][2]).lower())}
        gone = {n['id'] for n in self.nodes if n.get('node_kind') == 'page' and n.get('source_file') in moved}
        found |= {e.get('source_file') for e in self.edges if e['target'] in gone and e.get('source_file') in files}
        return found

    def extract(self, rels):
        """Graphify's extract() with the plugin, bypassing its per-file cache for every note: its key is the note's
        bytes, so a note whose [[link]] target appeared or disappeared would get its old links back, and on Windows
        reading that cache measured slower than parsing the Markdown. Path.resolve() is memoized for the call:
        Graphify resolves the same few hundred paths once per link edge (5 of 9 s on 539 notes)."""
        gx, resolve, memo = self.gx, Path.resolve, {}

        def resolve_once(path, strict=False):
            key = (str(path), strict)
            if key not in memo:
                memo[key] = resolve(path, strict)
            return memo[key]
        load, save = gx.load_cached, gx.save_cached
        gx.load_cached, gx.save_cached, Path.resolve = (lambda *a, **k: None), (lambda *a, **k: None), resolve_once
        try:
            with contextlib.redirect_stdout(io.StringIO()):  # its progress lines; stdout is one JSON line per generation
                return gx.extract([self.vault / rel for rel in rels], cache_root=self.out / '.runtime', root=self.vault, parallel=False)
        finally:
            gx.load_cached, gx.save_cached, Path.resolve = load, save, resolve

    def refresh(self, stamps):
        started = time.perf_counter()
        files = self.hashes(stamps)
        full = self.published is None
        old = self.files
        changed = {f for f in files if f in old and old[f] != files[f]}
        added, deleted = set(files) - set(old), set(old) - set(files)
        timing = {'kind': 'full' if full else 'incremental'}
        if full:
            parsed, kept_nodes, kept_edges = sorted(files), [], []
        else:
            affected = (changed | added | self.dependents(added | deleted, files)) & set(files)
            if not affected and not deleted:
                self.published = stamps
                return
            gone = affected | deleted
            kept_nodes = [n for n in self.nodes if (n.get('source_file') or '') not in gone]
            kept_edges = [e for e in self.edges if (e.get('source_file') or '') not in gone]
            parsed = sorted(affected)
            self.pending_recluster += len(changed | added | deleted)
        self.report('updating', changedFiles=len(changed | added), deletedFiles=len(deleted), error=None)
        t = time.perf_counter()
        fresh = self.extract(parsed) if parsed else {'nodes': [], 'edges': []}
        timing['extractMs'] = round((time.perf_counter() - t) * 1000)
        merged = {n['id']: n for n in kept_nodes}
        for node in fresh['nodes']:
            merged[node['id']] = node
        every = kept_edges + fresh['edges']
        broken = [] if self.degraded else self.broken(merged, every)
        edges = [e for e in every if e['source'] in merged and e['target'] in merged]
        used = {e[k] for e in edges for k in ('source', 'target')}
        nodes = [n for n in merged.values() if n.get('source_file') in files or (not n.get('source_file') and n['id'] in used)]
        keep = {n['id'] for n in nodes}
        edges = [e for e in edges if e['source'] in keep and e['target'] in keep]
        recluster = full or self.pending_recluster >= RECLUSTER_AFTER
        artifact, membership = self.publish(nodes, edges, files, broken, recluster, changed | added, timing)
        # Links to missing notes stay in memory: a later update of another note must still report them broken.
        self.edges = edges + [e for e in every if e['source'] in keep and e['target'] not in merged]
        self.nodes, self.files, self.published, self.membership = nodes, files, stamps, membership
        if recluster:
            self.pending_recluster = 0
        atomic(self.out / '.runtime' / 'state.json', {'schemaVersion': SCHEMA, 'pipelineVersion': PIPELINE_VERSION, 'vaultRoot': str(self.vault),
                                                      'extractor': self.extractor, 'membership': membership})
        timing.update(totalMs=round((time.perf_counter() - started) * 1000), parsed=len(parsed), deleted=len(deleted),
                      failed=len(fresh.get('failed_sources') or []))
        self.status['generation'] = artifact['generation']
        self.report('current', force=True, error=None, pages=len(artifact['pages']), extractor=self.extractor, last=timing)
        print(json.dumps({'generation': artifact['generation'], 'pages': len(artifact['pages']), **timing}), flush=True)

    def broken(self, merged, edges):
        """Links to notes that do not exist (Obsidian offers to create them), by the name written."""
        out, seen = [], set()
        for e in edges:
            rel, name = e.get('relation', ''), e.get('target_name')
            if e['target'] in merged or e.get('target_file') or not name or not (rel == 'links_to' or rel.startswith('prop_')):
                continue
            key = (e.get('source_file'), fold(name))
            if key not in seen:
                seen.add(key)
                out.append({'nota': e.get('source_file'), 'enlace': name, 'linea': int(str(e.get('source_location') or 'L0')[1:] or 0)})
        return sorted(out, key=lambda b: (b['nota'] or '', b['linea']))

    def publish(self, nodes, edges, files, broken, recluster, touched, timing):
        t = time.perf_counter()
        pages = {n['id']: n for n in nodes if n.get('node_kind') == 'page' and n.get('source_file') in files}
        by_file = {n['source_file']: i for i, n in pages.items()}
        owner, heads = {}, defaultdict(list)
        for n in nodes:
            kind = n.get('node_kind')
            owner[n['id']] = n['id'] if n['id'] in pages or kind == 'tag' else by_file.get(n.get('source_file')) if kind == 'heading' else None
            if kind == 'heading' and n.get('source_file') in by_file:
                heads[by_file[n['source_file']]].append([int(str(n.get('source_location') or 'L0')[1:] or 0), n.get('label')])
        graph = self.nx.Graph()
        graph.add_nodes_from(sorted(pages))
        links = defaultdict(dict)  # (page, page) -> {relation: {anchor}}
        for e in edges:
            a, b, rel = owner.get(e['source']), owner.get(e['target']), e.get('relation', '')
            if not a or not b or a == b or rel == 'contains':
                continue
            weight = .5 if rel == 'tagged' else 1.5 if rel.startswith('prop_') else 1.
            if graph.has_edge(a, b):
                graph[a][b]['weight'] += weight
            else:
                graph.add_edge(a, b, weight=weight)
            if a in pages and b in pages:
                links[(a, b)].setdefault(rel, set()).add(e.get('anchor'))
        # Communities per page (tags included as bridges). Sticky between full clusterings, so a view does not jump.
        if recluster or not self.membership:
            communities = self.cluster(graph) if graph.number_of_nodes() else {}
            previous = {n: c for n, c in (self.membership or self.previous).items() if n in graph}
            if previous and communities:
                communities = self.remap(communities, previous)
            member = {n: c for c, members in communities.items() for n in members}
        else:
            moved = {i for i, n in pages.items() if n['source_file'] in touched}
            member = {n: c for n, c in self.membership.items() if n in graph and n not in moved}
            pending = sorted(n for n in graph if n not in member)
            for _ in range(2):  # a second pass settles a new note linked only to another new note
                for n in pending:
                    votes = Counter()
                    for neighbour, data in graph[n].items():
                        if neighbour in member and neighbour != n:
                            votes[member[neighbour]] += data.get('weight', 1.)
                    if votes:
                        member[n] = min(votes, key=lambda c: (-votes[c], c))
            next_id = max(member.values(), default=-1) + 1
            for n in pending:
                if n not in member:
                    member[n], next_id = next_id, next_id + 1
        timing['clusterMs'] = round((time.perf_counter() - t) * 1000)
        t = time.perf_counter()
        order = sorted(pages, key=lambda i: pages[i]['source_file'])
        index = {n: i for i, n in enumerate(order)}
        indeg, outdeg = Counter(b for _, b in links), Counter(a for a, _ in links)

        def kind_of(n):
            attrs, fm = pages[n].get('attributes') or {}, pages[n].get('frontmatter') or {}
            value = attrs.get('type') or fm.get('type') or fm.get('tipo')
            return value.strip() if isinstance(value, str) and value.strip() else None
        rows = []
        for n in order:
            attrs, path = pages[n].get('attributes') or {}, pages[n]['source_file']
            row = {'id': n, 'path': path, 'title': Path(path).stem}
            if kind_of(n):
                row['type'] = kind_of(n)
            for key in ('tags', 'aliases'):
                if attrs.get(key):
                    row[key] = attrs[key]
            row.update(community=member.get(n), **{'in': indeg[n], 'out': outdeg[n]})
            if heads.get(n):
                row['h'] = sorted(heads[n])
            rows.append(row)
        page_edges = []
        for (a, b), rels in sorted(links.items(), key=lambda kv: (index[kv[0][0]], index[kv[0][1]])):
            for rel in sorted(r for r in rels if r != 'references' or len(rels) == 1):
                anchors = sorted(x for x in rels[rel] if x)
                page_edges.extend([[index[a], index[b], rel, x] for x in anchors] or [[index[a], index[b], rel]])
        by_community = defaultdict(list)
        for n in order:
            by_community[member.get(n)].append(n)
        communities = []
        for cid, members in by_community.items():
            if cid is None:
                continue
            tags = Counter(t for n in members for t in (pages[n].get('attributes') or {}).get('tags', []))
            tag, count = min(tags.items(), key=lambda kv: (-kv[1], kv[0])) if tags else (None, 0)
            mocs = [n for n in members if (kind_of(n) or '').lower() in ('mapa', 'indice')]
            hub = min(mocs or members, key=lambda n: (-indeg[n], pages[n]['source_file']))
            label = '#' + tag if tag and count >= max(2, .3 * len(members)) else Path(pages[hub]['source_file']).stem
            communities.append({'id': cid, 'label': label, 'size': len(members), 'hub': pages[hub]['source_file']})
        communities.sort(key=lambda c: (-c['size'], c['id']))
        parent = {a: b for (a, b), rels in links.items() if 'prop_deriva_de' in rels}
        artifact = {
            'schemaVersion': SCHEMA, 'pipelineVersion': PIPELINE_VERSION, 'generation': uuid.uuid4().hex, 'generatedAt': now(),
            'vaultRoot': str(self.vault), 'extractor': self.extractor, 'degraded': self.degraded,
            'counts': {'pages': len(rows), 'edges': len(page_edges), 'communities': len(communities), 'tags': sum(1 for n in nodes if n.get('node_kind') == 'tag')},
            'pages': rows, 'edges': page_edges, 'communities': communities,
            'hubs': [{'path': pages[n]['source_file'], 'in': indeg[n]} for n in sorted(pages, key=lambda n: (-indeg[n], pages[n]['source_file']))[:10] if indeg[n]],
            'orphans': [{'path': pages[n]['source_file'], **({'type': kind_of(n)} if kind_of(n) else {}), **({'isolated': True} if not outdeg[n] else {})}
                        for n in order if not indeg[n] and (kind_of(n) or '').lower() not in NO_ORPHAN_TYPES][:1000],
            'broken': broken[:1000],
            'duplicates': self.duplicates(pages, order, kind_of, parent, links, files),
        }
        atomic(self.out / 'vault-graph.json', artifact)
        timing['artifactMs'] = round((time.perf_counter() - t) * 1000)
        return artifact, member

    def duplicates(self, pages, order, kind_of, parent, links, files):
        """The same rule written in several notes: rule pieces (under a Regla/Reglas heading, or in a note that is
        a rule) sharing >= 80% of their 4-word shingles, outside one deriva_de family, grouped per rule."""
        units = []
        for n in order:
            digest, whole = files[pages[n]['source_file']], (kind_of(n) or '').lower() in RULE_NOTE_TYPES
            if digest not in self.units:
                self.units[digest] = rule_units(self.notes[pages[n]['source_file']][2])
            units.extend((n, line, text, shingles) for line, text, shingles, ruled in self.units[digest] if whole or ruled)
        current = set(files.values())
        self.units = {k: v for k, v in self.units.items() if k in current}
        inverted = defaultdict(list)
        for i, unit in enumerate(units):
            for shingle in unit[3]:
                inverted[shingle].append(i)
        hits = Counter()
        for members in inverted.values():
            if 2 <= len(members) <= 20:  # a sentence in more notes is a template, not a repeated rule
                for x in range(len(members)):
                    for y in range(x + 1, len(members)):
                        if units[members[x]][0] != units[members[y]][0]:
                            hits[(members[x], members[y])] += 1
        root = lambda n: parent.get(n, n)
        group = list(range(len(units)))

        def find(i):
            while group[i] != i:
                group[i] = group[group[i]]
                i = group[i]
            return i
        pairs = []
        for (x, y), count in sorted(hits.items()):
            a, b = units[x][0], units[y][0]
            containment = count / min(len(units[x][3]), len(units[y][3]))
            if containment >= .8 and root(a) != root(b) and root(a) != b and root(b) != a:
                pairs.append((x, y, containment, (a, b) in links or (b, a) in links))
                group[find(x)] = find(y)
        clusters = defaultdict(lambda: {'units': set(), 'min': 1., 'linked': False})
        for x, y, containment, linked in pairs:
            c = clusters[find(x)]
            c['units'] |= {x, y}
            c['min'], c['linked'] = min(c['min'], containment), c['linked'] or linked
        out = []
        for c in clusters.values():
            members = sorted(c['units'], key=lambda i: (pages[units[i][0]]['source_file'], units[i][1]))
            notes = sorted({(pages[units[i][0]]['source_file'], units[i][1]) for i in members})
            out.append({'texto': units[members[0]][2], 'notas': [list(n) for n in notes[:20]], 'total': len(notes),
                        'contencion': round(c['min'], 2), 'enlazadas': c['linked']})
        return sorted(out, key=lambda d: (-d['total'], d['texto']))[:100]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--vault', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--watch', action='store_true')
    parser.add_argument('--once', action='store_true')
    parser.add_argument('--parent-stdin', action='store_true')
    parser.add_argument('--poll', type=float, default=1.)
    parser.add_argument('--debounce', type=float, default=1.)
    args = parser.parse_args()
    vault, out = args.vault.resolve(), args.out.resolve()
    watch = args.watch and not args.once
    if out == vault or out.is_relative_to(vault):
        print('Graphify (memoria): la salida no puede estar dentro de la memoria.', file=sys.stderr)
        return 2
    try:
        lock = Lock(out / '.runtime' / 'worker.lock')
    except OSError:
        print('Graphify (memoria): ya hay un actualizador activo para este índice.', file=sys.stderr)
        return 75
    stop = threading.Event()
    if args.parent_stdin:
        def parent_ended():
            sys.stdin.buffer.read()
            stop.set()
        threading.Thread(target=parent_ended, daemon=True).start()
    worker = Worker(vault, out)
    last_signature, first_change, last_change, retry_at, failures = None, 0., 0., 0., 0
    try:
        worker.report('checking', force=True)
        worker.setup()
        while not stop.is_set():
            tick = time.monotonic()
            try:
                stamps = worker.scan()
                if stamps != last_signature:
                    last_change, last_signature, retry_at = tick, stamps, 0.
                    first_change = first_change or tick
                if stamps != worker.published:
                    if worker.status.get('state') != 'error':  # a failed update keeps saying so until its retry
                        worker.report('stale', error=None)
                    if (not watch or tick - last_change >= args.debounce or tick - first_change >= 5) and tick >= retry_at:
                        first_change = tick
                        worker.refresh(stamps)
                        first_change, failures = 0., 0
                else:
                    worker.report('current', error=None)
                    first_change, failures = 0., 0
                if not watch:
                    return 0
            except Exception as error:
                failures += 1
                worker.report('error', error=str(error)[:600], retryAfterSeconds=min(60, 2 ** min(failures, 6)))
                print('Graphify (memoria): ' + str(error)[:600], file=sys.stderr, flush=True)
                if not watch:
                    return 1
                retry_at = tick + min(60, 2 ** min(failures, 6))
            stop.wait(max(.1, args.poll))
        return 0
    except Exception as error:  # Graphify missing or broken: nothing to publish
        worker.report('error', force=True, error=f'Graphify no está disponible: {error}'[:600])
        print('Graphify (memoria): ' + str(error)[:600], file=sys.stderr, flush=True)
        return 1
    finally:
        worker.report('stopped', force=True)
        lock.close()


if __name__ == '__main__':
    sys.exit(main())
