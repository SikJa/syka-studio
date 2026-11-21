/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Full-text index of the memory, by section: what lets the agent fetch the one paragraph it needs instead of reading
// notes. SQLite FTS5 (built into Node and Electron, nothing to install), kept outside the vault so Obsidian never
// sees it. It is a cache: rebuilt whenever a note changed, in about 150 ms for 500 notes. The graph (Graphify)
// adds which notes matter most and which belong together; without it, search still works on text and links.

import { createHash } from 'node:crypto';
import { lstat, mkdir, readdir, readFile, realpath } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { splitFrontmatter } from './vault';

export type Section = { path: string; title: string; heading: string; body: string; tags: string; start: number; end: number; type: string; status: string };
/** What the graph knows about the notes; optional. Paths are vault-relative with forward slashes. */
/** One note in the Memory view's search list; `rank` orders it and stays internal. */
export type Coincidencia = { ruta: string; titulo: string; tipo: string; seccion: string; fragmento: string; porNombre: boolean; rank: number };
export type Grafo = { autoridad(path: string): number; relacionadas(semillas: { path: string; peso: number }[], excluir: Set<string>, n: number): { path: string; por: string }[] };

const MAX_NOTE_BYTES = 1_000_000;
const STOP = new Set(['que', 'los', 'las', 'del', 'una', 'uno', 'con', 'por', 'para', 'como', 'mas', 'muy', 'esto', 'esta', 'este', 'sin', 'pero', 'cuando', 'todo', 'cada', 'algo', 'hay', 'son', 'sus', 'the', 'and', 'for', 'with', 'what']);
const TYPE_PRIOR: Record<string, number> = { reglas: 1.3, oficio: 1.25, formato: 1.2, ficha: 1.2, marca: 1.15, estilo: 1.1, referencia: 1.1, lecciones: 1.1, indice: 0.7, mapa: 0.5 };

const plain = (text: string) => text.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '');

/** A note cut into its sections: the text before the first heading, then one per heading, comments removed. */
export function sectionsOf(path: string, text: string): Section[] {
  const { data, body } = splitFrontmatter(text);
  const title = path.split('/').pop()!.replace(/\.md$/i, '');
  const type = typeof data.type === 'string' ? data.type : '', status = typeof data.status === 'string' ? data.status : 'vigente';
  const propertyTags = Array.isArray(data.tags) ? data.tags.filter((tag): tag is string => typeof tag === 'string') : [];
  const clean = body.replace(/<!--[\s\S]*?-->/g, '');
  const lines = clean.split(/\r?\n/);
  const offset = text.split(/\r?\n/).length - lines.length;
  const sections: Section[] = [];
  let heading = '', start = 0, buffer: string[] = [];
  const flush = (end: number) => {
    const content = buffer.join('\n').trim();
    if (content || heading) {
      const inline = [...content.matchAll(/(?:^|\s)#([\p{L}][\p{L}\p{N}_/-]*)/gu)].map(match => match[1]!);
      sections.push({ path, title, heading, body: content, tags: [...propertyTags, ...inline].join(' '), start: start + offset + 1, end: end + offset, type, status });
    }
  };
  lines.forEach((line, index) => {
    const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) { buffer.push(line); return; }
    flush(index);
    heading = match[1]!.length === 1 ? '' : match[2]!;
    start = index; buffer = [];
  });
  flush(lines.length);
  return sections.filter(section => section.body || section.heading);
}

/** Query terms for FTS5: content words, accent-free, as prefixes, any of them. */
export function ftsQuery(q: string): string | null {
  const words = [...new Set(plain(q).match(/[\p{L}\p{N}]+/gu) ?? [])].filter(word => word.length > 2 && !STOP.has(word));
  return words.length ? words.slice(0, 12).map(word => `"${word}"*`).join(' OR ') : null;
}

const cut = (text: string, max: number) => text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;

export class MemoriaIndex {
  private db: DatabaseSync | null = null;
  private signature = '';
  private links = new Map<string, Set<string>>();
  private readonly root: string;
  private readonly dir: string;
  constructor(root: string, indexDir: string) { this.root = root; this.dir = indexDir; }

  private async open(): Promise<DatabaseSync> {
    if (this.db) return this.db;
    await mkdir(this.dir, { recursive: true });
    const name = createHash('sha256').update(await realpath(this.root).catch(() => this.root)).digest('hex').slice(0, 16);
    const db = new DatabaseSync(join(this.dir, `${name}.sqlite`));
    db.exec(`CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
      CREATE VIRTUAL TABLE IF NOT EXISTS sec USING fts5(title, heading, body, tags, path UNINDEXED, start UNINDEXED, end UNINDEXED, type UNINDEXED, status UNINDEXED,
        tokenize = "unicode61 remove_diacritics 2", prefix = '3 4 5');`);
    this.signature = (db.prepare('SELECT value FROM meta WHERE key = ?').get('signature') as { value?: string } | undefined)?.value ?? '';
    this.db = db;
    return db;
  }

  /** Every note with its size and date: cheap enough to check before each search. */
  private async files(): Promise<{ path: string; abs: string; stamp: string }[]> {
    const base = await realpath(this.root);
    const found: { path: string; abs: string; stamp: string }[] = [];
    const walk = async (folder: string, depth: number) => {
      for (const entry of await readdir(folder, { withFileTypes: true }).catch(() => [])) {
        if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
        const abs = join(folder, entry.name);
        if (entry.isDirectory()) { if (depth < 6) await walk(abs, depth + 1); continue; }
        if (!entry.isFile() || !/\.md$/i.test(entry.name)) continue;
        const info = await lstat(abs).catch(() => null);
        if (info && info.size <= MAX_NOTE_BYTES) found.push({ path: relative(base, abs).split(sep).join('/'), abs, stamp: `${info.size}:${Math.round(info.mtimeMs)}` });
      }
    };
    await walk(base, 0);
    return found.sort((a, b) => a.path.localeCompare(b.path));
  }

  /** Rebuilds the index when any note changed since the last build. */
  async refresh(): Promise<void> {
    const db = await this.open();
    const files = await this.files();
    const signature = createHash('sha256').update(files.map(file => `${file.path}\0${file.stamp}`).join('\n')).digest('hex');
    if (signature === this.signature && this.links.size) return;
    const texts = await Promise.all(files.map(file => readFile(file.abs, 'utf8').catch(() => '')));
    // Links by note name, as Obsidian resolves them: [[Name]], [[Name#Heading]], [[Name|alias]], or a property.
    const byName = new Map<string, string>();
    files.forEach((file, index) => {
      byName.set(plain(file.path.split('/').pop()!.replace(/\.md$/i, '')), file.path);
      const aliases = splitFrontmatter(texts[index]!).data.aliases;
      for (const alias of Array.isArray(aliases) ? aliases : []) if (typeof alias === 'string') byName.set(plain(alias), file.path);
    });
    const links = new Map<string, Set<string>>();
    files.forEach((file, index) => {
      for (const match of texts[index]!.matchAll(/\[\[([^\]|#^]+)/g)) {
        const target = byName.get(plain(match[1]!.trim().split('/').pop()!));
        if (!target || target === file.path) continue;
        if (!links.has(file.path)) links.set(file.path, new Set());
        if (!links.has(target)) links.set(target, new Set());
        links.get(file.path)!.add(target); links.get(target)!.add(file.path);
      }
    });
    const insert = db.prepare('INSERT INTO sec (title, heading, body, tags, path, start, end, type, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    db.exec('BEGIN');
    try {
      db.exec('DELETE FROM sec');
      files.forEach((file, index) => {
        for (const section of sectionsOf(file.path, texts[index]!)) insert.run(section.title, section.heading, section.body, section.tags, section.path, section.start, section.end, section.type, section.status);
      });
      db.prepare('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)').run('signature', signature);
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    this.signature = signature;
    this.links = links;
  }

  /** The best section for `q` and the notes that go with it, in about 200 tokens. */
  async buscar(q: string, grafo?: Grafo): Promise<{ q: string; hit?: { nota: string; seccion: string; ruta: string; texto: string }; otras: { nota: string; ruta: string; por: string }[]; grafo: string }> {
    await this.refresh();
    const match = ftsQuery(q);
    const grafoState = grafo ? 'graphify' : 'sin grafo';
    if (!match) return { q, otras: [], grafo: grafoState };
    const rows = (await this.open()).prepare(`SELECT title, heading, body, path, start, end, type, status, bm25(sec, 4.0, 3.0, 1.0, 2.0) AS score
      FROM sec WHERE sec MATCH ? AND status NOT IN ('reemplazada', 'archivada') ORDER BY score LIMIT 40`).all(match) as (Section & { score: number })[];
    const ranked = rows.filter(row => !row.path.startsWith('Archivo/')).map(row => {
      const nav = row.body.replace(/\[\[[^\]]*\]\]|[-*:\s]/g, '').length < row.body.length * 0.35;
      // The text before the first heading only introduces the note (it repeats its summary); approved rules are what
      // the agent comes for.
      const intro = !row.heading ? (row.body.length < 80 ? 0.4 : 0.6) : 1;
      const rules = /^- .+\(\d{4}-\d{2}-\d{2}\)/m.test(row.body) ? 1.3 : 1;
      const weight = (TYPE_PRIOR[row.type] ?? 1) * intro * rules * (nav ? 0.35 : 1)
        * (grafo ? 1 + 0.25 * Math.log(1 + grafo.autoridad(row.path)) : 1);
      return { ...row, rank: -row.score * weight };
    }).sort((a, b) => b.rank - a.rank);
    const best = ranked[0];
    if (!best) return { q, otras: [], grafo: grafoState };
    const exclude = new Set([best.path]);
    let otras: { path: string; por: string }[];
    if (grafo) {
      const top = ranked.filter((row, index, list) => list.findIndex(other => other.path === row.path) === index).slice(0, 8);
      const max = top[0]?.rank || 1;
      otras = grafo.relacionadas(top.map(row => ({ path: row.path, peso: row.rank / max })), exclude, 3);
    } else {
      const linked = this.links.get(best.path) ?? new Set<string>();
      const seen = new Set(exclude);
      otras = [];
      for (const row of ranked) {
        if (otras.length >= 3 || seen.has(row.path)) continue;
        seen.add(row.path);
        otras.push({ path: row.path, por: linked.has(row.path) ? 'enlace' : 'texto' });
      }
    }
    return {
      q,
      hit: { nota: best.title, seccion: best.heading, ruta: `${best.path}#L${best.start}-${best.end}`, texto: cut(best.body, 700) },
      otras: otras.map(other => ({ nota: other.path.split('/').pop()!.replace(/\.md$/i, ''), ruta: other.path, por: other.por })),
      grafo: grafoState,
    };
  }

  /**
   * What the Memory view lists while the person types: the notes whose name matches first, then the ones whose text
   * does, one row per note with the passage that matched between \u0001 and \u0002.
   */
  async lista(q: string, limit = 30): Promise<Coincidencia[]> {
    await this.refresh();
    const needle = plain(q.trim());
    if (!needle) return [];
    const db = await this.open();
    const found = new Map<string, Coincidencia>();
    // One row per note: its first section, whose text opens the note.
    const notes = db.prepare('SELECT path, title, type, body, min(rowid) FROM sec GROUP BY path').all() as { path: string; title: string; type: string; body: string }[];
    for (const note of notes) {
      const name = plain(note.title);
      if (!name.includes(needle) && !plain(note.path).includes(needle)) continue;
      found.set(note.path, { ruta: note.path, titulo: note.title, tipo: note.type, seccion: '', fragmento: cut(note.body.replace(/\s+/g, ' '), 140), porNombre: true, rank: name.startsWith(needle) ? 2 : 1 });
    }
    const match = ftsQuery(q);
    if (match) {
      const rows = db.prepare(`SELECT path, title, heading, type, snippet(sec, 2, char(1), char(2), '…', 16) AS fragmento, bm25(sec, 4.0, 3.0, 1.0, 2.0) AS score
        FROM sec WHERE sec MATCH ? AND status NOT IN ('reemplazada', 'archivada') ORDER BY score LIMIT 200`).all(match) as { path: string; title: string; heading: string; type: string; fragmento: string; score: number }[];
      for (const row of rows) {
        if (row.path.startsWith('Archivo/')) continue;
        const known = found.get(row.path);
        // A note found by name still shows the passage that matched, when there is one.
        if (known?.porNombre && !known.seccion && row.fragmento.includes('\u0001')) { known.seccion = row.heading; known.fragmento = row.fragmento; continue; }
        if (known) continue;
        found.set(row.path, { ruta: row.path, titulo: row.title, tipo: row.type, seccion: row.heading, fragmento: row.fragmento, porNombre: false, rank: -row.score * (TYPE_PRIOR[row.type] ?? 1) });
      }
    }
    return [...found.values()].sort((a, b) => Number(b.porNombre) - Number(a.porNombre) || b.rank - a.rank).slice(0, limit);
  }

  /** The notes linked from or to a note, by Obsidian's link rules. */
  async enlaces(path: string): Promise<string[]> {
    await this.refresh();
    return [...(this.links.get(path) ?? [])].sort();
  }

  close(): void { this.db?.close(); this.db = null; }
}
