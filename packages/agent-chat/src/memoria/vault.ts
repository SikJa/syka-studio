/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The person's memory: a folder of Markdown notes in Obsidian's format (YAML properties, [[links]], #tags), which
// any Markdown editor opens and Obsidian reads as a vault. The notes are the truth; indexes and graphs built from
// them live in MACHINE_DIR or outside the folder and can always be rebuilt. Syka finds a note by its `type`
// property, never by its folder, so a person reorganising the vault in Obsidian breaks nothing.

import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, realpath, rename, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { Document, parseDocument } from 'yaml';

/** Machine data (index, graph, proposals, history). Obsidian skips folders that start with a dot. */
export const MACHINE_DIR = '.syka-memoria';
export const NOTE_TYPES = ['mapa', 'ficha', 'reglas', 'formato', 'oficio', 'referencia', 'estilo', 'marca', 'lecciones', 'indice'] as const;
export type NoteType = typeof NOTE_TYPES[number];

export type NoteMeta = { path: string; title: string; type?: string; summary?: string; updated?: string; scope?: string; status?: string; aliases: string[] };
export type Note = { meta: NoteMeta; frontmatter: Record<string, unknown>; body: string; hash: string };
export type Rule = { text: string; date?: string; id?: string; line: number };

const MAX_NOTE_BYTES = 1_000_000;
const MAX_DEPTH = 6;
const hashOf = (text: string) => createHash('sha256').update(text).digest('hex');
export const today = () => new Date().toISOString().slice(0, 10);

/** A note's title made safe as a file name everywhere: Obsidian's forbidden link characters and Windows' (a colon makes an alternate stream). */
export function cleanTitle(title: string): string {
  const clean = title.replace(/[\\/:*?"<>|#^[\]\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').replace(/[. ]+$/, '').trim().slice(0, 120);
  if (!clean) throw Error('El título de la nota quedó vacío.');
  return clean;
}

/** Splits a note into its YAML properties and its body. Properties that do not parse are kept as they are. */
export function splitFrontmatter(text: string): { data: Record<string, unknown>; raw: string | null; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!match) return { data: {}, raw: null, body: text };
  const document = parseDocument(match[1]!);
  const value = document.errors.length ? null : document.toJSON() as unknown;
  const data = value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return { data, raw: match[1]!, body: text.slice(match[0].length) };
}

/** The properties with `changes` applied, keeping every key, comment and order it already had (Obsidian's own included). */
export function mergeFrontmatter(raw: string | null, changes: Record<string, unknown>): string {
  // A note without properties starts from a block mapping, the style Obsidian writes (a parsed '{}' would stay inline).
  const document = raw && raw.trim() ? parseDocument(raw) : new Document({});
  if (document.errors.length) throw Error('Las propiedades de la nota tienen un error de formato; corregilas antes de guardar.');
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined) document.delete(key); else document.set(key, value);
  }
  // One property per line, never folded: long summaries stay readable in Obsidian's source mode.
  return document.toString({ lineWidth: 0 }).trimEnd();
}

export const composeNote = (properties: string, body: string) => `---\n${properties}\n---\n\n${body.replace(/^(\r?\n)+/, '')}`;

/** The absolute path of a note inside the vault, refusing anything that would leave it or touch a hidden folder. */
export async function notePath(root: string, rel: string): Promise<string> {
  if (typeof rel !== 'string' || !rel.trim() || isAbsolute(rel)) throw Error('Indicá la ruta de la nota dentro de la memoria.');
  const parts = rel.replace(/\\/g, '/').split('/');
  if (parts.some(part => !part || part === '.' || part === '..' || part.startsWith('.'))) throw Error('Esa ruta sale de la memoria o entra en una carpeta oculta.');
  if (!/\.md$/i.test(rel)) throw Error('Las notas de la memoria son archivos .md.');
  const base = await realpath(root);
  const path = resolve(base, ...parts);
  // An existing ancestor reached through a link could lead out of the vault.
  let probe = dirname(path);
  while (probe.length >= base.length) {
    const real = await realpath(probe).catch(() => null);
    if (real) {
      const inside = relative(base, real);
      if (inside.startsWith('..') || isAbsolute(inside)) throw Error('Esa ruta sale de la memoria.');
      break;
    }
    probe = dirname(probe);
  }
  const info = await lstat(path).catch(() => null);
  if (info?.isSymbolicLink()) throw Error('La memoria no sigue accesos directos.');
  return path;
}

function metaOf(path: string, data: Record<string, unknown>): NoteMeta {
  const text = (value: unknown) => typeof value === 'string' && value.trim() ? value.trim() : typeof value === 'number' || value instanceof Date ? String(value instanceof Date ? value.toISOString().slice(0, 10) : value) : undefined;
  const list = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : typeof value === 'string' ? [value] : [];
  const name = path.split('/').pop()!.replace(/\.md$/i, '');
  return { path, title: name, type: text(data.type), summary: text(data.summary), updated: text(data.updated), scope: text(data.scope), status: text(data.status), aliases: list(data.aliases) };
}

/** Every note in the vault with its properties, skipping hidden folders, links and oversized files. */
export async function listNotes(root: string): Promise<NoteMeta[]> {
  const base = await realpath(root);
  const notes: NoteMeta[] = [];
  const walk = async (folder: string, depth: number) => {
    for (const entry of await readdir(folder, { withFileTypes: true }).catch(() => [])) {
      if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
      const path = join(folder, entry.name);
      if (entry.isDirectory()) { if (depth < MAX_DEPTH) await walk(path, depth + 1); continue; }
      if (!entry.isFile() || !/\.md$/i.test(entry.name)) continue;
      const info = await lstat(path).catch(() => null);
      if (!info || info.size > MAX_NOTE_BYTES) continue;
      const text = await readFile(path, 'utf8').catch(() => null);
      if (text === null) continue;
      notes.push(metaOf(relative(base, path).split(sep).join('/'), splitFrontmatter(text).data));
    }
  };
  await walk(base, 0);
  return notes.sort((a, b) => a.path.localeCompare(b.path, 'es'));
}

export async function readNote(root: string, rel: string): Promise<Note> {
  const path = await notePath(root, rel);
  const text = await readFile(path, 'utf8').catch(() => { throw Error(`No existe la nota ${rel}.`); });
  const { data, body } = splitFrontmatter(text);
  return { meta: metaOf(rel.replace(/\\/g, '/'), data), frontmatter: data, body, hash: hashOf(text) };
}

async function atomicWrite(path: string, text: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const temporary = join(dirname(path), `.${randomUUID()}.tmp`);
  await writeFile(temporary, text);
  await rename(temporary, path);
}

/**
 * Writes a note. With `expectedHash`, refuses when the file changed since it was read, as when the person edited it
 * in Obsidian meanwhile: nothing is overwritten silently. `updated` is set to today.
 */
export async function writeNote(root: string, rel: string, change: { body?: string; properties?: Record<string, unknown> }, expectedHash?: string): Promise<{ hash: string; created: boolean }> {
  const path = await notePath(root, rel);
  const current = await readFile(path, 'utf8').catch(() => null);
  if (expectedHash !== undefined && (current === null ? expectedHash !== '' : hashOf(current) !== expectedHash)) {
    throw Error(`La nota ${rel} cambió desde que la leíste (quizás la editaron en Obsidian). Leela de nuevo y repetí el cambio.`);
  }
  const before = current === null ? { raw: null, body: '' } : splitFrontmatter(current);
  const properties = mergeFrontmatter(before.raw, { ...change.properties, updated: today() });
  const text = composeNote(properties, change.body ?? before.body);
  await atomicWrite(path, text);
  return { hash: hashOf(text), created: current === null };
}

/** Writes a note only when it does not exist yet; never touches the person's own. */
export async function createNoteIfMissing(root: string, rel: string, properties: Record<string, unknown>, body: string): Promise<boolean> {
  const path = await notePath(root, rel);
  if (await lstat(path).then(() => true, () => false)) return false;
  await atomicWrite(path, composeNote(mergeFrontmatter(null, properties), body));
  return true;
}

const RULE_HEADING = /^##\s+Reglas\s*$/i;
const RULE_LINE = /^- (.+?)(?: \((\d{4}-\d{2}-\d{2})\))?(?: \^(r-[a-z0-9]+))?\s*$/;

/** The rules a note keeps under its "## Reglas" heading: one line each, with the date it was approved. */
export function rulesOf(body: string): Rule[] {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex(line => RULE_HEADING.test(line.trim()));
  if (start < 0) return [];
  const rules: Rule[] = [];
  for (let i = start + 1; i < lines.length && !/^#{1,2}\s/.test(lines[i]!); i++) {
    const match = RULE_LINE.exec(lines[i]!.trim());
    if (match) rules.push({ text: match[1]!, ...(match[2] ? { date: match[2] } : {}), ...(match[3] ? { id: match[3] } : {}), line: i });
  }
  return rules;
}

export const newRuleId = () => `r-${randomBytes(4).readUInt32BE().toString(36).padStart(6, '0').slice(-6)}`;

/** The body with one more rule at the end of its "## Reglas" section, created when the note has none. */
export function withRule(body: string, text: string, date: string, id: string): string {
  const clean = text.replace(/\s+/g, ' ').replace(/[()]/g, '').replace(/^-\s*/, '').trim();
  if (!clean) throw Error('Escribí la regla.');
  const line = `- ${clean} (${date}) ^${id}`;
  const lines = body.replace(/\s+$/, '').split(/\r?\n/);
  const start = lines.findIndex(entry => RULE_HEADING.test(entry.trim()));
  if (start < 0) return `${lines.join('\n')}\n\n## Reglas\n\n${line}\n`;
  let end = start + 1;
  while (end < lines.length && !/^#{1,2}\s/.test(lines[end]!)) end++;
  // After the last rule or comment of the section, before its trailing blank lines.
  let at = end;
  while (at > start + 1 && !lines[at - 1]!.trim()) at--;
  lines.splice(at, 0, ...(at === start + 1 ? ['', line] : [line]));
  return `${lines.join('\n')}\n`;
}

/** Every folder of the vault (vault-relative, forward slashes), hidden ones and links left out; empty ones too. */
export async function listFolders(root: string): Promise<string[]> {
  const base = await realpath(root);
  const found: string[] = [];
  const walk = async (folder: string, depth: number) => {
    for (const entry of await readdir(folder, { withFileTypes: true }).catch(() => [])) {
      if (!entry.isDirectory() || entry.isSymbolicLink() || entry.name.startsWith('.')) continue;
      const path = join(folder, entry.name);
      found.push(relative(base, path).split(sep).join('/'));
      if (depth < MAX_DEPTH) await walk(path, depth + 1);
    }
  };
  await walk(base, 0);
  return found.sort((a, b) => a.localeCompare(b, 'es'));
}

/** A folder inside the vault, made safe the same way note titles are. */
export async function createFolder(root: string, parent: string, name: string): Promise<string> {
  const rel = [parent.replace(/^\/+|\/+$/g, ''), cleanTitle(name)].filter(Boolean).join('/');
  const probe = await notePath(root, `${rel}/x.md`);
  await mkdir(dirname(probe), { recursive: true });
  return rel;
}

/**
 * Renames a note and, as Obsidian does, rewrites the [[links]] that pointed to it by name, keeping their heading
 * and alias parts. Refuses to overwrite another note.
 */
export async function renameNote(root: string, from: string, title: string): Promise<{ path: string; links: number }> {
  const source = await notePath(root, from);
  const clean = cleanTitle(title);
  const to = [from.split('/').slice(0, -1).join('/'), `${clean}.md`].filter(Boolean).join('/');
  const target = await notePath(root, to);
  if (source === target) return { path: from, links: 0 };
  if (await lstat(target).then(() => true, () => false)) throw Error('Ya existe una nota con ese nombre en esa carpeta.');
  await rename(source, target);
  const oldName = from.split('/').pop()!.replace(/\.md$/i, '');
  const escaped = oldName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`\\[\\[(?:[^\\]|#]*/)?${escaped}(?=[\\]|#])`, 'gi');
  let links = 0;
  for (const note of await listNotes(root)) {
    const path = await notePath(root, note.path);
    const text = await readFile(path, 'utf8').catch(() => null);
    if (!text || !pattern.test(text)) continue;
    pattern.lastIndex = 0;
    const next = text.replace(pattern, () => { links++; return `[[${clean}`; });
    await atomicWrite(path, next);
  }
  return { path: to, links };
}
