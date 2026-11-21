# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.
"""Obsidian-vault extractor for Graphify 0.9.76: a plugin, not a fork.

Extends Graphify (graphifyy, Apache-2.0) by wrapping its own Markdown extractor, so every id and
edge Graphify makes stays as it is. It adds full YAML properties; tags (properties and #inline;
a hex color is not a tag) as `tag_<slug>` nodes; properties holding [[links]] as typed edges
`prop_<key>`; links per section (heading, or the page before its first heading, --links_to-->
page) with their #anchor and written name; Markdown links with %20 or from the vault root; and a
summary of each section as `rationale`. It relies on private APIs of graphifyy==0.9.76:
`self_test()` checks them so the worker can fall back to the unpatched extractor (degraded).
"""
from __future__ import annotations

import os
import re
import shutil
import tempfile
import unicodedata
from pathlib import Path
from urllib.parse import unquote

VERSION = 1
SUMMARY_CAP = 220
_WIKI = re.compile(r"(!?)\[\[([^\]|#^]+?)(?:#([^\]|]+))?(?:\\?\|([^\]]*))?\]\]")
_MDLINK = re.compile(r"(?<!!)\[[^\]]*\]\(\s*<?([^)\s>]+?\.md)(?:#([^)\s>]*))?>?\)", re.I)
_TAG = re.compile(r"(?:(?<=\s)|^)#([\w/\-]+)", re.UNICODE)
_CODE_SPAN = re.compile(r"`[^`]*`")
_COMMENT = re.compile(r"<!--.*?-->")
_HEADING = re.compile(r"^(#{1,6})\s+(.+?)\s*#*\s*$")
_HEX = re.compile(r"^(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$")
_saved: dict = {}


def slug(text: str) -> str:
    text = unicodedata.normalize("NFKD", str(text).lower())
    text = "".join(c for c in text if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9/_-]+", "-", text).strip("-")


def _valid_tag(tag: str) -> bool:
    # Obsidian: at least one non-digit. Syka: a hex color written as #FF5A1F is not a tag.
    return bool(tag) and not _HEX.match(tag) and any(not c.isdigit() for c in tag)


def parse_yaml(lines: list[str]) -> dict:
    try:
        import yaml  # PyYAML (MIT)
        data = yaml.safe_load("\n".join(lines))
        return data if isinstance(data, dict) else {}
    except ImportError:
        pass
    except Exception:
        return {}
    out: dict = {}
    key = None
    for raw in lines:
        item = re.match(r"^\s*-\s+(.*)$", raw)
        if item and key is not None:
            if not isinstance(out.get(key), list):
                out[key] = []
            out[key].append(item.group(1).strip().strip("\"'"))
            continue
        m = re.match(r"^([A-Za-z0-9_][\w\-. ]*):\s*(.*)$", raw)
        if not m:
            continue
        key, val = m.group(1).strip(), m.group(2).strip()
        if val.startswith("[") and val.endswith("]") and not val.startswith("[["):
            out[key] = [v.strip().strip("\"'") for v in val[1:-1].split(",") if v.strip()]
        else:
            out[key] = val.strip("\"'") if val else []
    return out


def _strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for item in value:
            if isinstance(item, list):  # an unquoted [[X]] is a nested list in YAML
                yield "[[" + "".join(map(str, item)) + "]]"
            else:
                yield from _strings(item)


def summary(body: list[str]) -> str:
    text = _COMMENT.sub("", "\n".join(line for line in body if line.strip()))
    text = re.sub(r"!\[\[[^\]]*\]\]", "", text)
    text = re.sub(r"\[\[([^\]|#]+)(?:#[^\]|]*)?\|([^\]]*)\]\]", r"\2", text)
    text = re.sub(r"\[\[([^\]|#]+)(?:#([^\]|]*))?\]\]", lambda m: m.group(1) + (f" > {m.group(2)}" if m.group(2) else ""), text)
    text = re.sub(r"\s+", " ", text).strip()
    return text if len(text) <= SUMMARY_CAP else text[:SUMMARY_CAP].rsplit(" ", 1)[0] + "…"


def install() -> None:
    import graphify.extract as gx
    from graphify.extractors import markdown as md
    from graphify.extractors.base import _make_id
    from graphify.security import sanitize_metadata
    if getattr(gx, "_syka_memoria", False):
        return
    original = md.extract_markdown
    for name in ("_resolve_markdown_link", "_split_frontmatter", "_vault_lookup", "_active_scan_root"):
        if not callable(getattr(md, name, None)):
            raise AttributeError(f"graphify.extractors.markdown.{name} no existe")

    def page_of(target: str, source_dir: Path, wikilink: bool):
        resolved = md._resolve_markdown_link(target, source_dir, wikilink=wikilink)
        if resolved is None:
            return None, None
        try:
            found = str(resolved) if resolved.is_file() else None
        except OSError:
            found = None
        return _make_id(str(resolved)), found

    def md_link(target: str, source_dir: Path):
        """Relative to the note, then from the vault root, then by name anywhere (Obsidian's order)."""
        tid, found = page_of(target, source_dir, False)
        root = md._active_scan_root()
        if found or root is None or Path(target).is_absolute():
            return tid, found
        candidate = Path(os.path.normpath(str(Path(root) / target)))
        if candidate.is_file():
            return _make_id(str(candidate)), str(candidate)
        hit = md._vault_lookup(target if target.lower().endswith(".md") else target + ".md", Path(root))
        return (_make_id(str(hit)), str(hit)) if hit is not None else (tid, found)

    def extract_vault_markdown(path: Path) -> dict:
        result = original(path)
        if result.get("error"):
            return result
        try:
            lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
        except OSError:
            return result
        nodes, edges = result["nodes"], result["edges"]
        page_id = _make_id(str(path))
        page = next((n for n in nodes if n["id"] == page_id), None)
        heads = {int(str(n["source_location"])[1:]): n for n in nodes if n.get("node_kind") == "heading"}
        source_dir = path.parent

        def edge(src, tgt, rel, line, weight=1.0, **extra):
            item = {"source": src, "target": tgt, "relation": rel, "confidence": "EXTRACTED",
                    "source_file": str(path), "source_location": f"L{line}", "weight": weight}
            item.update({k: v for k, v in extra.items() if v is not None})
            edges.append(item)

        fm_lines, body_start = md._split_frontmatter(lines)
        fm = parse_yaml(fm_lines) if fm_lines else {}
        tags: dict[str, int] = {}
        for value in _strings(fm.get("tags", [])):
            for part in re.split(r"[,\s]+", value):
                if _valid_tag(part.lstrip("#")):
                    tags.setdefault(slug(part.lstrip("#")), 1)
        for key, value in fm.items():
            if key in ("tags", "aliases"):
                continue
            for text in _strings(value):
                for m in _WIKI.finditer(text):
                    tid, found = page_of(m.group(2).strip(), source_dir, True)
                    if tid and tid != page_id:
                        edge(page_id, tid, f"prop_{slug(key).replace('/', '_') or 'x'}", 1, 1.5,
                             target_file=found, target_name=m.group(2).strip(), anchor=m.group(3))

        in_fence, current = False, None  # current = line of the heading (None = before the first one)
        bodies: dict = {None: []}
        section_tags: dict = {None: set()}
        for i, raw in enumerate(lines[body_start:], start=body_start):
            ln = i + 1
            if raw.strip().startswith(("```", "~~~")):
                in_fence = not in_fence
                continue
            if in_fence:
                continue
            if _HEADING.match(raw) and ln in heads:
                current = ln
                bodies[ln], section_tags[ln] = [], set()
                continue
            bodies[current].append(raw)
            clean = _COMMENT.sub("", _CODE_SPAN.sub("", raw))
            for m in _TAG.finditer(clean):
                tag = m.group(1).rstrip("/")
                if _valid_tag(tag):
                    tags.setdefault(slug(tag), ln)
                    section_tags[current].add(slug(tag))
            owner = heads[current]["id"] if current else page_id
            seen = set()
            for m in _WIKI.finditer(clean):
                if m.group(1):
                    continue  # an embed, not a link
                name = m.group(2).strip()
                tid, found = page_of(name, source_dir, True)
                if tid and tid != page_id and (tid, m.group(3)) not in seen:
                    seen.add((tid, m.group(3)))
                    edge(owner, tid, "links_to", ln, target_file=found, target_name=name, anchor=m.group(3))
            for m in _MDLINK.finditer(clean):
                name = unquote(m.group(1))
                tid, found = md_link(name, source_dir)
                if tid and tid != page_id:
                    edge(owner, tid, "links_to", ln, target_file=found, target_name=name,
                         anchor=unquote(m.group(2)) if m.group(2) else None)
                    if page is not None and found:
                        edge(page_id, tid, "references", ln, target_file=found)  # the %20 or root link the original misses

        for ln, node in heads.items():
            text = summary(bodies.get(ln, []))
            if text:
                node["rationale"] = text
            if section_tags.get(ln):
                node["attributes"] = {"tags": sorted(section_tags[ln])}
        if page is not None:
            if fm:
                page["frontmatter"] = sanitize_metadata(fm)
            intro = summary(bodies.get(None, []))
            if intro:
                page["rationale"] = intro
            attrs = {"tags": sorted(tags)} if tags else {}
            aliases = [a for a in _strings(fm.get("aliases", [])) if a.strip()]
            if aliases:
                attrs["aliases"] = aliases
            kind = fm.get("type", fm.get("tipo"))
            if isinstance(kind, str) and kind.strip():
                attrs["type"] = kind.strip()
            if attrs:
                page["attributes"] = attrs
        for tag, ln in tags.items():
            tid = "tag_" + tag.replace("/", "_").replace("-", "_")
            nodes.append({"id": tid, "label": "#" + tag, "file_type": "concept", "node_kind": "tag",
                          "source_file": "", "source_location": None})
            edge(page_id, tid, "tagged", ln, 0.5)
        return result

    _saved.update(dispatch={ext: gx._DISPATCH.get(ext) for ext in (".md", ".mdx", ".qmd")},
                  md=md.extract_markdown, gx=getattr(gx, "extract_markdown", None))
    for ext in (".md", ".mdx", ".qmd"):
        gx._DISPATCH[ext] = extract_vault_markdown
    md.extract_markdown = extract_vault_markdown
    gx.extract_markdown = extract_vault_markdown
    gx._syka_memoria = True


def uninstall() -> None:
    import graphify.extract as gx
    from graphify.extractors import markdown as md
    if not _saved:
        return
    for ext, fn in _saved["dispatch"].items():
        if fn is not None:
            gx._DISPATCH[ext] = fn
    md.extract_markdown = _saved["md"]
    if _saved["gx"] is not None:
        gx.extract_markdown = _saved["gx"]
    gx._syka_memoria = False
    _saved.clear()


FIXTURE = {
    "Mapa.md": "---\ntype: mapa\ntags: [inicio]\n---\n# Mapa\n\nEmpieza en [[Regla A]].\n\n## Oficios\n\n- [[Regla A#Regla]]\n- [Nota B](Carpeta/Nota%20B.md)\n",
    "Carpeta/Regla A.md": "---\ntype: reglas\ntags:\n  - audio\naliases:\n  - regla a\n---\n# Regla A\n\n## Regla\n\nLa música va 20 dB debajo de la voz. #voz\n",
    "Carpeta/Nota B.md": "---\ntipo: regla\nderiva_de: \"[[Regla A]]\"\n---\n# Nota B\n\n## Detalle\n\nVer [la regla](Carpeta/Regla%20A.md) y [[Falta]].\n",
}


def self_test(scratch: Path) -> tuple[bool, str]:
    """Runs the installed plugin through Graphify's own extract() on a fixture vault."""
    import graphify.extract as gx
    folder = Path(tempfile.mkdtemp(prefix="selftest-", dir=str(scratch)))
    load, save = gx.load_cached, gx.save_cached
    gx.load_cached, gx.save_cached = (lambda *a, **k: None), (lambda *a, **k: None)
    try:
        for rel, text in FIXTURE.items():
            (folder / rel).parent.mkdir(parents=True, exist_ok=True)
            (folder / rel).write_text(text, encoding="utf-8")
        result = gx.extract([folder / rel for rel in sorted(FIXTURE)], cache_root=folder, root=folder, parallel=False)
        nodes = {n["id"]: n for n in result["nodes"]}
        pages = {n["source_file"]: n for n in nodes.values() if n.get("node_kind") == "page"}
        page_id = {path: n["id"] for path, n in pages.items()}
        rels = {(e["source"], e["target"], e["relation"], e.get("anchor")) for e in result["edges"]}
        rule, note, mapa = page_id.get("Carpeta/Regla A.md"), page_id.get("Carpeta/Nota B.md"), page_id.get("Mapa.md")
        heading = {(n["source_file"], n.get("label")): n for n in nodes.values() if n.get("node_kind") == "heading"}
        checks = [
            ("páginas", rule and note and mapa),
            ("tags", {"tag_inicio", "tag_audio", "tag_voz"} <= set(nodes)),
            ("propiedad", (note, rule, "prop_deriva_de", None) in rels),
            ("ancla", any(s == heading.get(("Mapa.md", "Oficios"), {}).get("id") and t == rule and r == "links_to" and a == "Regla" for s, t, r, a in rels)),
            ("%20", any(t == note and r == "links_to" for s, t, r, a in rels)),
            ("raíz", any(s == heading.get(("Carpeta/Nota B.md", "Detalle"), {}).get("id") and t == rule for s, t, r, a in rels)),
            ("roto", any(e.get("target_name") == "Falta" and e["target"] not in nodes for e in result["edges"])),
            ("texto", "20 dB" in heading.get(("Carpeta/Regla A.md", "Regla"), {}).get("rationale", "")),
            ("tipo", (pages.get("Carpeta/Regla A.md", {}).get("attributes") or {}).get("type") == "reglas"),
        ]
        failed = [name for name, ok in checks if not ok]
        return (not failed, "" if not failed else "falló el autotest del extractor: " + ", ".join(failed))
    except Exception as error:  # a private API that moved or changed shape
        return False, f"falló el autotest del extractor: {type(error).__name__}: {error}"[:300]
    finally:
        gx.load_cached, gx.save_cached = load, save
        shutil.rmtree(folder, ignore_errors=True)
