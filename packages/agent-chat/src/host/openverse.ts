/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Real recordings from Openverse (openverse.org, the open catalogue of Creative Commons media: Freesound, Jamendo
// and others), chosen by ear. One call searches, brings the candidates into the project, has Syka's listening
// engine hear each one (does it match the description, does it sound recorded or made by code) and keeps the best,
// each with its licence written next to it. No key: Openverse answers anonymous requests, 20 a minute and 200 a day.
// What it serves from Freesound is the high-quality MP3 preview, not the original file.

import { appendFile, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, sep } from 'node:path';
import { analysisSource } from './media-analysis';
import { findListening, runListening } from './earshot-analysis';
import type { ToolSearch } from './local-tools';

export const OPENVERSE_TOOL = {
  type: 'function', name: 'syka_openverse',
  description: 'Real recorded sounds and music from Openverse (Creative Commons: Freesound, Jamendo and more), chosen by ear. action:find takes a description in English of the sound wanted, brings up to eight candidates, listens to each (how well it matches the description, and whether it sounds recorded or synthesized) and keeps the best in the project with their licence recorded. The first place for real sound effects (impacts, whooshes, clicks, materials): reach for it before the library, and always when a critique says a sound reads as synthesized. kind sfx (default, up to 15 s) or music. Effects come CC0 only (no credit needed) unless allowAttribution; music also takes CC BY, and each kept sound says whether its credit has to be shown (needsCredit). 10-60 seconds. The person still listens.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    action: { type: 'string', enum: ['find'] },
    query: { type: 'string', minLength: 2, maxLength: 120, description: 'What the sound is, in English, as a short caption: "a soft cork pop", "a fast air whoosh", "calm piano music".' },
    kind: { type: 'string', enum: ['sfx', 'music'] },
    keep: { type: 'integer', minimum: 1, maximum: 5, description: 'How many of the best to keep (default 3).' },
    allowAttribution: { type: 'boolean', description: 'Also take CC BY sounds. Their credit is written in the ledger and has to be shown with the video.' },
  }, required: ['action', 'query'] },
};

type Found = { id: string; title: string; creator: string; license: string; licenseUrl: string; page: string; url: string; seconds: number; provider: string; attribution: string };
export type Heard = { path: string; z: number; verdict: string; sounds_most_like?: string; p_real: number | null; realness: string };

const API = 'https://api.openverse.org/v1/audio/';
const within = (root: string, path: string) => { const rel = relative(root, path); return !isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep); };
const slugOf = (text: string) => text.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

/** The candidates of one Openverse answer that can be used: a direct audio file, a known licence, a sane length. */
export function parseOpenverse(body: unknown, kind: 'sfx' | 'music'): Found[] {
  const results = (body as { results?: Record<string, unknown>[] } | null)?.results ?? [];
  const found: Found[] = [];
  for (const row of results) {
    const url = typeof row.url === 'string' ? row.url : '', seconds = typeof row.duration === 'number' ? row.duration / 1000 : NaN;
    const license = String(row.license ?? '').toLowerCase();
    if (!/^https:\/\//.test(url) || !['cc0', 'by', 'pdm'].includes(license) || !(seconds > 0.1) || seconds > (kind === 'sfx' ? 15 : 600)) continue;
    found.push({ id: String(row.id ?? ''), title: String(row.title ?? '').replace(/\s+/g, ' ').trim().slice(0, 100) || 'Sin título', creator: String(row.creator ?? '').slice(0, 80), license: `${license.toUpperCase()}${row.license_version ? ` ${row.license_version}` : ''}`,
      licenseUrl: String(row.license_url ?? ''), page: String(row.foreign_landing_url ?? ''), url, seconds: Math.round(seconds * 100) / 100, provider: String(row.provider ?? ''), attribution: String(row.attribution ?? '').replace(/\s+/g, ' ').trim().slice(0, 300) });
  }
  return found;
}

/**
 * Which of the heard candidates are worth keeping, best first: a sound that does not match the description at all
 * is dropped, and so is an effect that reads as made by code (a clean synthesized tone is not what was asked for
 * here). Music is not judged on that: produced music scores as it scores.
 */
export function choose(heard: Heard[], kind: 'sfx' | 'music', keep: number): { kept: Heard[]; dropped: { path: string; why: string }[] } {
  const dropped: { path: string; why: string }[] = [], good: Heard[] = [];
  for (const item of [...heard].sort((a, b) => b.z - a.z)) {
    if (item.verdict === 'no match') dropped.push({ path: item.path, why: `no coincide con la descripción (z ${item.z}); suena más a ${item.sounds_most_like ?? 'otra cosa'}` });
    else if (kind === 'sfx' && item.realness === 'likely code-synthesized') dropped.push({ path: item.path, why: `suena sintetizado (p_real ${item.p_real})` });
    else if (good.length < keep) good.push(item);
    else dropped.push({ path: item.path, why: 'había mejores' });
  }
  return { kept: good, dropped };
}

type Args = { action?: string; query?: string; kind?: string; keep?: number; allowAttribution?: boolean };

export async function openverse(cwd: string, raw: unknown, search?: ToolSearch, signal?: AbortSignal): Promise<unknown> {
  const args = (raw ?? {}) as Args;
  if (args.action !== 'find') throw Error('Usá action:find con query.');
  if (typeof args.query !== 'string' || args.query.trim().length < 2 || args.query.length > 120) throw Error('Indicá en inglés qué sonido buscás (query), en una frase corta.');
  const kind = args.kind === 'music' ? 'music' : 'sfx', keep = Number.isInteger(args.keep) ? Math.min(Math.max(args.keep!, 1), 5) : 3, query = args.query.trim();
  const own = findListening({ ...process.env, ...search?.env });
  // Music with no credit asked is almost absent from the catalogue (measured: none for a plain request), so music
  // takes CC BY too and says which tracks need their credit shown.
  const licenses = args.allowAttribution || kind === 'music' ? 'cc0,pdm,by' : 'cc0,pdm';
  const ask = async (words: string) => {
    const url = new URL(API);
    url.searchParams.set('q', words); url.searchParams.set('page_size', '20'); url.searchParams.set('license', licenses);
    // Openverse's own 'music' category came back empty for plain requests (measured), so music is asked by length: 30 s to 10 min.
    url.searchParams.set('length', kind === 'music' ? 'short,medium' : 'shortest,short');
    const response = await fetch(url, { headers: { 'user-agent': 'SykaStudio/1.0 (video editor; audio search)' }, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(25_000)]) : AbortSignal.timeout(25_000) });
    if (response.status === 429) throw Error('Openverse llegó a su límite de pedidos sin clave (20 por minuto, 200 por día). Probá en un rato o usá la biblioteca.');
    if (!response.ok) throw Error(`Openverse respondió ${response.status}.`);
    return parseOpenverse(await response.json(), kind);
  };
  // The catalogue matches words, not sentences: a caption that finds few sounds is asked again by its last two
  // words, which in a caption are the thing itself ("a soft mouse click" -> "mouse click"). The ear judges both by the full caption.
  let candidates = await ask(query);
  const core = query.split(/\s+/).filter(word => word.length > 2).slice(-2).join(' ');
  if (candidates.length < 4 && core && core !== query) { const more = await ask(core); candidates = [...candidates, ...more.filter(item => !candidates.some(known => known.id === item.id))]; }
  candidates = candidates.slice(0, kind === 'music' ? 5 : 8);
  if (!candidates.length) return { state: 'empty', query, kind, nextAction: 'Describe the sound another way (what it is, not what it is for), allow CC BY with allowAttribution, or look in the library.' };

  const root = await realpath(cwd), folder = join(root, '03 Assets reutilizables', 'Audio', 'Openverse'), audition = join(folder, 'candidatos');
  await mkdir(audition, { recursive: true });
  if (!within(root, await realpath(audition))) throw Error('La carpeta de Openverse sale del proyecto.');
  const files: { found: Found; path: string }[] = [];
  for (const found of candidates) {
    try {
      const got = await fetch(found.url, { headers: { 'user-agent': 'SykaStudio/1.0 (video editor; audio search)' }, signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(40_000)]) : AbortSignal.timeout(40_000) });
      if (!got.ok) continue;
      const bytes = Buffer.from(await got.arrayBuffer());
      if (bytes.length < 2000 || bytes.length > 40_000_000) continue;
      const extension = /\.(mp3|ogg|wav|flac|m4a)(?:$|\?)/i.exec(found.url)?.[1]?.toLowerCase() ?? 'mp3';
      const path = join(audition, `openverse-${found.id.slice(0, 8)}-${slugOf(found.title) || 'sonido'}.${extension}`);
      await writeFile(path, bytes); files.push({ found, path });
    } catch { /* One candidate that does not arrive leaves the others. */ }
  }
  if (!files.length) throw Error('Openverse listó sonidos pero ninguno se pudo descargar.');

  // Heard by Syka's listening engine; without it the candidates are kept as found, and the answer says nobody heard them.
  let heard: Heard[] | null = null, listenNote = '';
  if (own) {
    try {
      const tools = await analysisSource(cwd, files[0]!.path, search);
      const result = await runListening(own, 'audition', { query, files: files.map(file => file.path), realness: kind === 'sfx' }, tools, 300_000, search, signal) as { results: Heard[] };
      heard = result.results;
    } catch (error) { listenNote = `La escucha falló (${error instanceof Error ? error.message.slice(0, 120) : 'error'}): se conservaron sin escuchar.`; }
  } else listenNote = 'La escucha propia no está instalada: se conservaron los primeros resultados sin escucharlos.';
  const order = heard ? choose(heard, kind, keep) : { kept: files.slice(0, keep).map(file => ({ path: file.path, z: 0, verdict: 'unheard', p_real: null, realness: 'unheard' }) as Heard), dropped: [] };

  const ledger = join(folder, 'LICENCIAS-OPENVERSE.md');
  const existing = await readFile(ledger, 'utf8').catch(() => '');
  if (!existing) await writeFile(ledger, '# Sonidos de Openverse\n\nCada archivo conserva la licencia Creative Commons de su autor. CC0 y dominio público no piden crédito. CC BY pide mostrar el crédito de la columna "Atribución" junto al video.\n\n| Archivo | Título | Autor | Licencia | Página | Atribución | Descargado |\n|---|---|---|---|---|---|---|\n');
  const kept = [];
  for (const item of order.kept) {
    const file = files.find(candidate => candidate.path === item.path)!, name = file.path.split(sep).pop()!, target = join(folder, name);
    await writeFile(target, await readFile(file.path));
    if (!existing.includes(`| ${name} |`)) await appendFile(ledger, `| ${name} | ${file.found.title.replace(/\|/g, '/')} | ${file.found.creator.replace(/\|/g, '/') || '—'} | ${file.found.license} | ${file.found.page} | ${file.found.license.startsWith('BY') ? file.found.attribution.replace(/\|/g, '/') : 'no hace falta'} | ${new Date().toISOString().slice(0, 10)} |\n`);
    kept.push({ path: relative(root, target).split(sep).join('/'), title: file.found.title, creator: file.found.creator, seconds: file.found.seconds, license: file.found.license, needsCredit: file.found.license.startsWith('BY'), source: file.found.provider,
      ...(heard ? { match: item.verdict, z: item.z, soundsMostLike: item.sounds_most_like, pReal: item.p_real, realness: item.realness } : {}) });
  }
  return { state: kept.length ? 'kept' : 'none-good', query, kind, heard: Boolean(heard), listened: files.length, kept,
    dropped: order.dropped.map(item => ({ title: files.find(candidate => candidate.path === item.path)?.found.title, why: item.why })),
    ledger: relative(root, ledger).split(sep).join('/'), ...(listenNote ? { note: listenNote } : {}),
    nextAction: kept.length ? 'Place the best one and check the mix again after exporting. These are Freesound previews in MP3, good for a web video. If a kept sound needs credit (needsCredit), show it with the video.' : 'None of the candidates matched by ear: describe the sound another way, in terms of what it is (material, action, size), and try again.' };
}
