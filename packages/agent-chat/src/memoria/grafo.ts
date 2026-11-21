/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The structure of the person's memory, from Graphify. A local worker (scripts/graphify-memoria.py) keeps
// vault-graph.json up to date outside the vault, and this module reads it: the notes many others point to rank first,
// and the notes that go with a search hit follow links and properties, not only words. Search works without it
// (indice.ts); a missing, broken or older artifact only means there is no graph.

import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureGraphifyMemoriaRuntime } from '../../../../scripts/lib/graphify-setup.mjs';
import type { Grafo } from './indice';

/** The artifact layout scripts/graphify-memoria.py writes (its PIPELINE_VERSION); any other is ignored. */
export const MEMORIA_GRAPH_PIPELINE = 1;
export const MEMORIA_GRAPH_FILE = 'vault-graph.json';

type Page = { id: string; path: string; title: string; type?: string; tags?: string[]; aliases?: string[]; community: number | null; in: number; out: number; h?: [number, string][] };
type Community = { id: number; label: string; size: number; hub: string };
export type MemoriaGraphArtifact = {
  schemaVersion: number; pipelineVersion: number; generation: string; generatedAt: string; vaultRoot: string; extractor: string; degraded: string | null;
  counts: { pages: number; edges: number; communities: number; tags: number };
  pages: Page[];
  /** Page-level typed links: [from, to, relation] or [from, to, relation, heading anchor]. */
  edges: ([number, number, string] | [number, number, string, string])[];
  communities: Community[];
  hubs: { path: string; in: number }[];
  orphans: { path: string; type?: string; isolated?: boolean }[];
  broken: { nota: string; enlace: string; linea: number }[];
  duplicates: { texto: string; notas: [string, number][]; total: number; contencion: number; enlazadas: boolean }[];
};

// How much a note of each type is worth next to a search hit or in a topic: rules and formats before indexes,
// diaries last. Syka's types plus the usual ones of a person's own vault; a note without a type sits in the middle.
const TYPE_PRIOR: Record<string, number> = {
  reglas: 1, oficio: 1, regla: 1, preferencia: 1, formato: 0.9, marca: 0.9, ficha: 0.8, lecciones: 0.7, mapa: 0.5, estilo: 0.4,
  referencia: 0.35, indice: 0.3, correccion: 0.3, tecnica: 0.25, receta: 0.25, checklist: 0.2, proyecto: 0.1, idea: 0.05, diario: 0.02,
};
const prior = (type?: string) => TYPE_PRIOR[(type ?? '').toLocaleLowerCase('es')] ?? 0.5;
const WHY: Record<string, string> = { prop_deriva_de: 'variante', prop_formatos: 'formato', prop_formato: 'formato', prop_regla: 'regla', prop_estilo: 'estilo',
  prop_proyecto: 'proyecto', prop_relacionados: 'relacionada', prop_marca: 'marca', prop_oficio: 'oficio' };
const fold = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const tagSlug = (text: string) => fold(text).replace(/[^a-z0-9/_-]+/g, '-').replace(/^-+|-+$/g, '');

type Loaded = { stamp: string; art: MemoriaGraphArtifact; byPath: Map<string, number>; byTitle: Map<string, number>; communities: Map<number, Community>; grafo: Grafo };
const loaded = new Map<string, Loaded>();

/** Personalized PageRank over the page graph: restart probability alpha at the seeds, a fixed number of steps. */
function pageRank(start: Int32Array, target: Int32Array, weight: Float64Array, degree: Float64Array, seed: Float64Array, alpha = 0.3, steps = 25): Float64Array {
  const n = seed.length;
  let rank = Float64Array.from(seed);
  for (let step = 0; step < steps; step++) {
    const next = new Float64Array(n);
    for (let i = 0; i < n; i++) if (seed[i]) next[i] = alpha * seed[i];
    for (let u = 0; u < n; u++) {
      if (!rank[u] || !degree[u]) continue;
      const share = (1 - alpha) * rank[u] / degree[u];
      for (let e = start[u]; e < start[u + 1]; e++) next[target[e]] += share * weight[e];
    }
    rank = next;
  }
  return rank;
}

function indexArtifact(art: MemoriaGraphArtifact, stamp: string): Loaded {
  const pages = art.pages, n = pages.length;
  const byPath = new Map(pages.map((page, i) => [page.path, i]));
  const byTitle = new Map<string, number>();
  pages.forEach((page, i) => { for (const name of [page.title, ...(page.aliases ?? [])]) if (!byTitle.has(fold(name))) byTitle.set(fold(name), i); });
  const communities = new Map(art.communities.map(community => [community.id, community]));
  // One weight per linked pair: a property link (prop_*) 1.5, any other link 1. Walked both ways; tags are not pages.
  const pair = new Map<number, number>(), relations = new Map<number, string[]>();
  const parent = new Int32Array(n).fill(-1), children: number[][] = pages.map(() => []);
  for (const [a, b, relation] of art.edges) {
    if (!(a >= 0 && a < n && b >= 0 && b < n) || a === b) continue;
    const key = a * n + b;
    pair.set(key, Math.max(pair.get(key) ?? 0, relation.startsWith('prop_') ? 1.5 : 1));
    relations.set(key, [...(relations.get(key) ?? []), relation]);
    if (relation === 'prop_deriva_de') { parent[a] = b; children[b].push(a); }
  }
  const start = new Int32Array(n + 1);
  for (const key of pair.keys()) { start[Math.floor(key / n) + 1]++; start[(key % n) + 1]++; }
  for (let i = 0; i < n; i++) start[i + 1] += start[i];
  const fill = start.slice(0, n), target = new Int32Array(start[n]), weight = new Float64Array(start[n]), degree = new Float64Array(n);
  for (const [key, w] of pair) {
    const a = Math.floor(key / n), b = key % n;
    target[fill[a]] = b; weight[fill[a]++] = w; degree[a] += w;
    target[fill[b]] = a; weight[fill[b]++] = w; degree[b] += w;
  }
  const relationsBetween = (a: number, b: number) => [...(relations.get(a * n + b) ?? []), ...(relations.get(b * n + a) ?? [])];
  // A variant of the hit's rule (deriva_de, either way) repeats it: never offered as related.
  const family = (i: number) => { const root = parent[i] >= 0 ? parent[i] : i; return [root, ...children[root], ...children[i]]; };
  const reason = (from: number, i: number) => {
    const found = relationsBetween(from, i), property = found.find(relation => relation.startsWith('prop_'));
    if (property) return WHY[property] ?? property.slice(5).replace(/_/g, ' ');
    if (found.length) return 'enlace';
    const community = pages[from]!.community;
    if (community !== null && community === pages[i]!.community) return `tema: ${communities.get(community)?.label ?? community}`;
    return 'cercana en el grafo';
  };
  const grafo: Grafo = {
    autoridad: path => pages[byPath.get(path) ?? -1]?.in ?? 0,
    relacionadas(semillas, excluir, count) {
      const seed = new Float64Array(n);
      let total = 0;
      for (const { path, peso } of semillas) {
        const i = byPath.get(path);
        if (i !== undefined && peso > 0 && Number.isFinite(peso)) { seed[i] += peso; total += peso; }
      }
      if (!total || count <= 0) return [];
      for (let i = 0; i < n; i++) seed[i] /= total;
      const score = pageRank(start, target, weight, degree, seed);
      const hits = [...excluir].map(path => byPath.get(path)).filter((i): i is number => i !== undefined);
      const banned = new Set(hits.flatMap(family));
      const ranked: [number, number][] = [];
      for (let i = 0; i < n; i++) if (score[i] > 0 && !banned.has(i) && !excluir.has(pages[i]!.path)) ranked.push([score[i] * prior(pages[i]!.type), i]);
      ranked.sort((x, y) => y[0] - x[0] || (pages[x[1]]!.path < pages[y[1]]!.path ? -1 : 1));
      const from = hits[0] ?? seed.indexOf(Math.max(...seed));
      return ranked.slice(0, count).map(([, i]) => ({ path: pages[i]!.path, por: reason(from, i) }));
    },
  };
  return { stamp, art, byPath, byTitle, communities, grafo };
}

function load(outDir: string): Loaded | undefined {
  const key = resolve(outDir), file = join(key, MEMORIA_GRAPH_FILE);
  const info = statSync(file, { throwIfNoEntry: false });
  if (!info) { loaded.delete(key); return undefined; }
  const previous = loaded.get(key), stamp = `${info.mtimeMs}:${info.size}`;
  if (previous?.stamp === stamp) return previous;
  let art: MemoriaGraphArtifact;
  // The worker replaces the file atomically; a file that does not parse keeps the last good generation.
  try { art = JSON.parse(readFileSync(file, 'utf8')) as MemoriaGraphArtifact; } catch { return previous; }
  if (art?.schemaVersion !== 1 || art.pipelineVersion !== MEMORIA_GRAPH_PIPELINE || !Array.isArray(art.pages) || !Array.isArray(art.edges) || !Array.isArray(art.communities)) {
    loaded.delete(key);
    return undefined;
  }
  if (previous && previous.art.generation === art.generation) { previous.stamp = stamp; return previous; }
  const fresh = indexArtifact(art, stamp);
  loaded.set(key, fresh);
  return fresh;
}

/** The memory's graph for syka_memoria: undefined until the worker has published one. Cheap per call (one stat). */
export function grafoDeMemoria(outDir: string): Grafo | undefined { return load(outDir)?.grafo; }

/** The topic of a note or a #tag: its page community, the ten notes that matter most in it first. */
export function temaDeMemoria(outDir: string, pathOrTag: string) {
  const graph = load(outDir);
  const query = pathOrTag.trim();
  if (!graph || !query) return undefined;
  const { art } = graph;
  let community: number | null | undefined;
  if (query.startsWith('#')) {
    const tag = tagSlug(query.slice(1));
    community = art.communities.find(entry => entry.label === `#${tag}`)?.id;
    if (community === undefined) {
      const votes = new Map<number, number>();
      for (const page of art.pages) if (page.community !== null && page.tags?.includes(tag)) votes.set(page.community, (votes.get(page.community) ?? 0) + 1);
      community = [...votes].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
    }
  } else {
    const path = query.replace(/\\/g, '/');
    const i = graph.byPath.get(path) ?? graph.byPath.get(`${path}.md`) ?? graph.byTitle.get(fold(path.split('/').pop()!.replace(/\.md$/i, '')));
    community = i === undefined ? undefined : art.pages[i]!.community;
  }
  if (community === undefined || community === null) return undefined;
  const score = (page: Page) => (1 + Math.log1p(page.in)) * prior(page.type);
  const members = art.pages.filter(page => page.community === community).sort((a, b) => score(b) - score(a) || (a.path < b.path ? -1 : 1));
  return { tema: graph.communities.get(community)?.label ?? String(community), notas: members.length,
    top: members.slice(0, 10).map(page => ({ nota: page.title, ruta: page.path, ...(page.type ? { tipo: page.type } : {}), entrantes: page.in })) };
}

/** What could be cleaned up in the memory: broken links, orphan notes by type, a rule written in several notes. */
export function saludDeMemoria(outDir: string) {
  const graph = load(outDir);
  if (!graph) return undefined;
  const { art } = graph;
  return { generacion: art.generation, fecha: art.generatedAt, extractor: art.extractor, ...(art.degraded ? { degradado: art.degraded } : {}),
    notas: art.counts.pages, enlaces: art.counts.edges, temas: art.counts.communities,
    rotos: { total: art.broken.length, lista: art.broken.slice(0, 50) },
    huerfanas: { total: art.orphans.length, lista: art.orphans.slice(0, 50) },
    duplicados: { total: art.duplicates.length, lista: art.duplicates.slice(0, 30) },
    centrales: art.hubs.slice(0, 5) };
}

/** Where graphify-memoria.py is: staged in the packaged app's runtime resources, or the repository's scripts in dev. */
export function memoriaGraphScripts(browserModulesRoot?: string): string | undefined {
  const has = (dir: string) => existsSync(join(dir, 'graphify-memoria.py')) && existsSync(join(dir, 'graphify_memoria_extractor.py'));
  if (browserModulesRoot) { const staged = join(browserModulesRoot, 'graphify-memoria'); return has(staged) ? staged : undefined; }
  for (let dir = dirname(fileURLToPath(import.meta.url)), depth = 0; depth < 8; depth++, dir = dirname(dir)) if (has(join(dir, 'scripts'))) return join(dir, 'scripts');
  return undefined;
}

type Status = { state?: string; pid?: number; checkedAt?: string };
const alive = (pid?: number) => { if (!pid || !Number.isSafeInteger(pid)) return false; try { process.kill(pid, 0); return true; } catch { return false; } };
/** Only what Python needs: no API key or token of the host's environment reaches Graphify. */
function workerEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { PYTHONUTF8: '1' };
  for (const name of ['PATH', 'SYSTEMROOT', 'TEMP', 'TMP']) { const value = process.env[name]; if (value) env[name] = value; }
  return env;
}

const services = new Map<string, { refs: number; stop: () => Promise<void> }>();
/**
 * Keeps the vault's graph current while the host runs: one supervised worker per index folder, shared by refcount.
 * Graphify (a slim venv, about 5 MB) is prepared in toolsRoot on first use. Returns the release.
 */
export function startMemoriaGraph(vaultRoot: string, outDir: string, toolsRoot: string, scriptsDir: string, log: (message: string) => void = () => {}): () => Promise<void> {
  outDir = resolve(outDir);
  const existing = services.get(outDir);
  if (existing) { existing.refs++; return () => release(outDir); }
  const say = (message: string) => log(`[memoria-grafo] ${message}`);
  let child: ChildProcess | undefined, stopped = false, launching = false, lastAttempt = 0, retryAfter = 0, failures = 0;
  const backoff = () => { failures++; retryAfter = Date.now() + Math.min(30 * 60_000, 60_000 * 2 ** Math.min(failures - 1, 5)); };
  const ensure = async () => {
    if (stopped || child || launching || Date.now() < retryAfter || Date.now() - lastAttempt < 5000) return;
    launching = true;
    try {
      if (!await stat(vaultRoot).then(info => info.isDirectory(), () => false)) return;  // the host creates it at start
      const status = await readFile(join(outDir, 'status.json'), 'utf8').then(text => JSON.parse(text) as Status, () => ({} as Status));
      // Another window or instance already keeps this index; the worker's OS lock arbitrates the rest.
      if (alive(status.pid) && status.state !== 'stopped' && Date.now() - Date.parse(status.checkedAt ?? '') < 60_000) return;
      lastAttempt = Date.now();
      const python = await ensureGraphifyMemoriaRuntime(toolsRoot, say);
      if (stopped) return;
      await mkdir(outDir, { recursive: true });
      const proc = spawn(python, ['-I', '-X', 'utf8', '-u', join(scriptsDir, 'graphify-memoria.py'), '--vault', vaultRoot, '--out', outDir, '--watch', '--parent-stdin'],
        { cwd: outDir, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: workerEnv() });
      child = proc;
      proc.stdin?.on('error', () => {});
      proc.stdout?.on('data', () => { failures = 0; });
      proc.stderr?.on('data', data => say(String(data).slice(0, 600).trim()));
      proc.once('error', error => { if (child === proc) child = undefined; backoff(); say(`No se pudo iniciar: ${error.message}`); });
      proc.once('exit', code => {
        if (child === proc) child = undefined;
        if (stopped || code === 0) return;
        if (code === 75) retryAfter = Date.now() + 60_000; else backoff();
      });
    } catch (error) {
      backoff();
      say((error as Error).message);
    } finally { launching = false; }
  };
  const timer = setInterval(() => void ensure().catch(error => say((error as Error).message)), 5000);
  timer.unref();
  services.set(outDir, { refs: 1, stop: async () => {
    stopped = true; clearInterval(timer);
    const proc = child; child = undefined;
    if (!proc || proc.exitCode !== null) return;
    await new Promise<void>(done => {
      const timeout = setTimeout(() => { proc.kill(); done(); }, 1800);
      proc.once('exit', () => { clearTimeout(timeout); done(); });
      proc.stdin?.end();
    });
  } });
  void ensure().catch(error => say((error as Error).message));
  return () => release(outDir);
}
async function release(outDir: string) { const service = services.get(outDir); if (!service || --service.refs > 0) return; services.delete(outDir); await service.stop(); }

/** What the graph view draws: the notes with their topic and weight, and the links between them. */
export function vistaDeMemoria(outDir: string) {
  const graph = load(outDir);
  if (!graph) return undefined;
  const { art } = graph;
  return {
    generacion: art.generation, ...(art.degraded ? { degradado: art.degraded } : {}),
    notas: art.pages.map(page => ({ ruta: page.path, titulo: page.title, ...(page.type ? { tipo: page.type } : {}), tema: page.community, entrantes: page.in })),
    enlaces: art.edges.map(edge => [edge[0], edge[1], edge[2]] as [number, number, string]),
    temas: art.communities.map(entry => ({ id: entry.id, nombre: entry.label, notas: entry.size })),
  };
}
