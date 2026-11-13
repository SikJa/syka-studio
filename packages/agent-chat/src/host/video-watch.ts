/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// A model watches a video and writes timestamped notes. Two routes, both the
// person's own: a Gemini API key, which sends picture and sound, or their
// Google account through the official Antigravity CLI, which only sees one
// frame per second, so motion is slowed down for it. Neither is trusted for
// timing or small text: cuts and silences are measured here, and every note
// that matters comes back with its frame to be confirmed before anything
// changes. The key lives in this process only; children never receive it.

import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { request as httpsRequest } from 'node:https';
import { mkdir, readFile, realpath, rm, stat } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import type { ToolImage } from '../protocol';
import { killTree, which } from './env';
import { detectShots, pictureOf, readFrameTrack } from './shot-detector';

export const VIDEO_WATCH_TOOL = {
  type: 'function' as const, name: 'syka_video_watch',
  description: 'A Gemini model WATCHES a video and returns timestamped notes, plus measured cuts and silences. path is a file in the project, a local path, or a public YouTube, Instagram, TikTok or X link. A YouTube link is watched where it is, with no download, whole or between start and end: it is the look BEFORE downloading, to know what the video is about, how it is made and which stretches are worth taking. It gives notes only, with no measured cuts and no frames; once a stretch is chosen, download it (syka_reference_video) and measure the file, and transcribe that file when the words must be exact. Any other link is downloaded for the watch and its copy removed afterwards. It takes about one minute for every three of video, and more when Google is busy (another model is tried by itself): before a long one, tell the person it will take a few minutes. There is no length limit: a video longer than 30 minutes is watched in consecutive 30-minute windows and merged, each window being its own request on the key of the person, so prefer start/end when only a part matters. modo: estilo (how a reference is made), qa (what a render sounds like and how it moves: sync, glitches, sound out of place; its PICTURE you check yourself, on the pictures of syka_reference_video with sampling: review, because measured side by side the small Gemini model missed defects a capable assistant saw), contenido (what is said and shown, repetitions, filler, what to cut or zoom), indice (what is said, seen and heard in each stretch, in order, plus the format and the editing style: a description with no opinion, for you to decide on). Gemini is the eyes and ears here, not the judge: which moments are best, what to cut and any text that goes on screen are yours to decide, from the words. For a YouTube link the result also brings transcripcion: the subtitles YouTube publishes, saved in the project with the time of every word; read that file to choose moments. Runs on the person\'s API key (picture and sound) or, when enabled in Settings, their Google account (picture only). Gemini invents small text and its times are approximate: take cuts and silences from mediciones, and confirm each note on the returned frame before changing anything.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    path: { type: 'string' }, start: { type: 'number', minimum: 0 }, end: { type: 'number', minimum: 0 },
    modo: { type: 'string', enum: ['estilo', 'qa', 'contenido', 'indice'] },
    pregunta: { type: 'string', maxLength: 600, description: 'What this analysis must answer, in the person\'s terms.' },
  }, required: ['path', 'modo'] },
};

export type VideoWatchAccess = { apiKey?: string; account: boolean };
let access: VideoWatchAccess = { account: false };
/** Sent by the desktop app at start and whenever Settings change; held only in this process's memory. */
export function setVideoWatchAccess(next: VideoWatchAccess): void { access = next; }

type Modo = 'estilo' | 'qa' | 'contenido' | 'indice';
const MODOS: readonly string[] = ['estilo', 'qa', 'contenido', 'indice'];
export type Nota = { inicio: number; fin: number; tipo: string; severidad: 'bloqueante' | 'visible' | 'menor' | 'estilo'; observacion: string };
type Vision = { resumen: string; notas: Nota[]; modelo: string; tokens?: number; saturados?: string[] };
type Tools = { ffmpeg?: string; ffprobe?: string; env?: Record<string, string> };

const API = 'https://generativelanguage.googleapis.com';
// The newest first; another one is tried only when Google reports the model saturated.
// The lite one last: it has a daily quota of its own, so it still answers when the others ran out (3.5-flash shares 3.6's).
export const API_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'];
const ACCOUNT_MODEL = 'gemini-3.8-flash-medium';
const MAX_WINDOW = 1800, MAX_PROXY_BYTES = 500_000_000, MAX_NOTES = 40, MAX_FRAMES = 6;
const MIN_FRAME_SPACING = 1, CUT_THRESHOLD = 4, MAX_CUTS = 200, MODEL_TIMEOUT = 600_000;
const SLOW_FACTOR = 4, SLOW_MAX_SECONDS = 30;
const SEVERIDADES = ['bloqueante', 'visible', 'menor', 'estilo'] as const;
const JSON_SHAPE = '\n\nRespondé únicamente con un objeto JSON, sin texto antes ni después, con esta forma exacta: {"resumen": texto, "notas": [{"inicio": segundos como número, "fin": segundos como número, "tipo": una o dos palabras, "severidad": "bloqueante" | "visible" | "menor" | "estilo", "observacion": texto}]}.';
const MAX_MERGED_FRAMES = 12;

const minutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
/** One answer out of the consecutive windows of a long video: measurements and notes in order, each window's summary kept apart. */
export function mergeWatches(parts: { output: unknown; images: ToolImage[] }[]): { output: unknown; images: ToolImage[] } {
  type Part = { video: { inicio: number; fin: number; audio: boolean }; mediciones: { cortes: unknown[]; silencios: unknown[] }; vista?: unknown; resumen?: string; notas?: unknown[]; evidencia?: { nota: number; t: number; ref: string }[]; error?: string; aviso?: string };
  const outs = parts.map(part => part.output as Part);
  const images = parts.flatMap(part => part.images).slice(0, MAX_MERGED_FRAMES), kept = new Set(images.map(image => image.ref));
  const notas: unknown[] = [], evidencia: { nota: number; t: number; ref: string }[] = [];
  for (const out of outs) {
    for (const item of out.evidencia ?? []) if (kept.has(item.ref)) evidencia.push({ ...item, nota: item.nota + notas.length });
    notas.push(...(out.notas ?? []));
  }
  const first = outs[0]!, last = outs.at(-1)!;
  return { output: {
    video: { inicio: first.video.inicio, fin: last.video.fin, duracion: Math.round((last.video.fin - first.video.inicio) * 100) / 100, audio: first.video.audio },
    mediciones: { cortes: outs.flatMap(out => out.mediciones.cortes), silencios: outs.flatMap(out => out.mediciones.silencios) },
    vista: outs.find(out => out.vista)?.vista ?? null,
    tramos: outs.map(out => ({ inicio: out.video.inicio, fin: out.video.fin, ...(out.error ? { error: out.error } : {}) })),
    // One summary per window, each said once and under the stretch it covers: each window was a separate request,
    // so the later ones describe the format and the style again and none of them knows the whole video.
    resumen: outs.filter(out => out.resumen).map(out => `De ${minutes(out.video.inicio)} a ${minutes(out.video.fin)}: ${out.resumen}`).join('\n\n'), notas, evidencia,
    aviso: `El video se miró en ${outs.length} tramos seguidos de hasta ${MAX_WINDOW / 60} minutos; cada tramo es un pedido aparte a Gemini. ${first.aviso ?? ''}`.trim(),
  }, images };
}

const SCHEMA = { type: 'object', properties: {
  resumen: { type: 'string' },
  notas: { type: 'array', items: { type: 'object', properties: {
    inicio: { type: 'number' }, fin: { type: 'number' }, tipo: { type: 'string' },
    severidad: { type: 'string', enum: [...SEVERIDADES] }, observacion: { type: 'string' },
  }, required: ['inicio', 'fin', 'tipo', 'severidad', 'observacion'] } },
}, required: ['resumen', 'notas'] };

const BRIEFS: Record<Modo, string> = {
  estilo: 'Analizá este video para que otro editor pueda recrear su ESTILO, no su contenido: estructura y duración del gancho, ritmo de cortes, cómo entra cada texto (cuántas palabras, posición, tamaño, peso, colores, resaltados), imágenes y elementos, movimientos de cámara, transiciones (tipo, duración, easing), paleta y texturas, música y efectos de sonido si los oís. tipo: estructura, ritmo, texto, imagen, camara, transicion, color, sonido. severidad: estilo.',
  qa: 'Revisá este video como un editor exigente antes de entregarlo. Listá SOLO problemas: texto cortado o fuera del cuadro, elementos que desaparecen de golpe, saltos o glitches, audio desincronizado o efectos fuera de lugar, caras o sujetos recortados, silencios raros, errores de ortografía, frames negros, tramos sin nada que mirar. tipo: texto, encuadre, glitch, audio, sincronia, ritmo.',
  indice: 'Hacé el ÍNDICE de este video para otro editor, que es quien va a decidir: vos solo describís lo que se ve y se oye. No elijas, no ordenes por importancia ni recomiendes. Una nota por tramo, en orden, cada vez que cambia el tema o lo que se ve (en un video largo, un tramo cada uno a tres minutos), cubriendo el video entero. En observacion poné, en este orden: de qué se habla; qué se ve (persona a cámara, pantalla compartida, gráfico, material de archivo, texto en pantalla y qué dice si es grande); cómo suena (voz sola, música de fondo, efectos, silencio). severidad: estilo en todas. tipo: una o dos palabras con el tema del tramo. En resumen poné tres cosas: de qué trata el video; el formato (vertical u horizontal, quién habla, idioma, calidad de imagen y de sonido); y el estilo de edición: ritmo de cortes, cómo entran y cómo se ven los textos, transiciones, paleta, música y efectos.',
  contenido: 'Actuá como editor. Listá con sus tiempos: repeticiones y arranques en falso con lo que se dice, muletillas y ruidos, ideas redundantes, tramos con la imagen quieta mientras se sigue hablando (no los marques para cortar: decí qué se dice y a qué zona del cuadro conviene acercarse), saltos accidentales y datos privados visibles. Si un texto no se lee con seguridad, decí que no se lee. tipo: repeticion, muletilla, ruido, redundancia, zoom, salto, privado.',
};

function prompt(modo: Modo, pregunta: string | undefined, seconds: number, slow: number, sound: boolean): string {
  return [BRIEFS[modo], pregunta ? `Lo que importa en este análisis: ${pregunta}` : '',
    sound ? '' : 'Este archivo llega sin sonido a propósito: no opines sobre el audio ni digas que no hay; si algo depende de escuchar, no lo incluyas.',
    `El archivo dura ${seconds.toFixed(1)} s${slow > 1 ? `, ralentizado ${slow} veces a propósito para que se vea el movimiento` : ''}. inicio y fin van en segundos desde el principio del archivo, con un decimal. Máximo ${MAX_NOTES} notas, en castellano, describiendo solo lo que realmente ves u oís.`,
  ].filter(Boolean).join('\n\n');
}

/** Scene changes from ffmpeg's scdet log, relative to the source. */
export function parseCuts(log: string, offset: number): { t: number; score: number }[] {
  const cuts = [...log.matchAll(/lavfi\.scd\.score: ([\d.]+), lavfi\.scd\.time: ([\d.]+)/g)]
    .map(match => ({ t: Math.round((Number(match[2]) + offset) * 100) / 100, score: Number(match[1]) }));
  return cuts.length <= MAX_CUTS ? cuts : cuts.sort((a, b) => b.score - a.score).slice(0, MAX_CUTS).sort((a, b) => a.t - b.t);
}

/** Silent stretches from ffmpeg's silencedetect log; one still open at the end closes with the window. */
export function parseSilences(log: string, offset: number, end: number): { inicio: number; fin: number }[] {
  const round = (value: number) => Math.round(value * 100) / 100;
  const found: { inicio: number; fin: number }[] = [];
  let open: number | null = null;
  for (const match of log.matchAll(/silence_(start|end): (-?[\d.]+)/g)) {
    const t = Math.max(Number(match[2]), 0) + offset;
    if (match[1] === 'start') open = t;
    else if (open !== null) { found.push({ inicio: round(open), fin: round(t) }); open = null; }
  }
  if (open !== null) found.push({ inicio: round(open), fin: round(end) });
  return found;
}

/**
 * A stretch of a link: the model sometimes answers with the clock of the original video written as minutes.seconds
 * (measured 2026-11-12: a 300-420 s stretch came back as 5.12, 5.21, 6.04, 7), not in seconds from the start of the
 * stretch. When every time reads as such a clock inside the stretch, they are turned into seconds from its start.
 */
export function clockTimes(raw: unknown, start: number | undefined, end: number | undefined): unknown {
  if (!Array.isArray(raw) || start === undefined || end === undefined || start < 60) return raw;
  const seconds = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) * 60 + Math.round((value % 1) * 100) : NaN;
  const clock = (value: unknown) => { const t = seconds(value); return typeof value === 'number' && (value % 1) < 0.6 && t >= start - 1 && t <= end + 1; };
  const rows = raw as { inicio?: unknown; fin?: unknown }[], timed = rows.filter(row => row && typeof row.inicio === 'number' && row.inicio !== 0);
  if (timed.length < 2 || !timed.every(row => clock(row.inicio) && (row.fin === undefined || row.fin === 0 || clock(row.fin)))) return raw;
  return rows.map(row => ({ ...row, inicio: row.inicio === 0 ? 0 : seconds(row.inicio) - start, ...(typeof row.fin === 'number' ? { fin: row.fin === 0 ? 0 : seconds(row.fin) - start } : {}) }));
}

/** Notes in source seconds: the slow-motion factor undone, kept inside the window, the serious ones first. */
export function normalizeNotes(raw: unknown, start: number, end: number, slow: number): Nota[] {
  if (!Array.isArray(raw)) return [];
  const notes: Nota[] = [];
  for (const row of raw as Record<string, unknown>[]) {
    if (!row || typeof row.observacion !== 'string' || !row.observacion.trim() || typeof row.inicio !== 'number' || !Number.isFinite(row.inicio)) continue;
    const place = (value: number) => Math.round(Math.min(Math.max(start + value / slow, start), end) * 100) / 100;
    const inicio = place(row.inicio);
    const fin = typeof row.fin === 'number' && Number.isFinite(row.fin) ? Math.max(place(row.fin), inicio) : inicio;
    const severidad = SEVERIDADES.includes(row.severidad as Nota['severidad']) ? row.severidad as Nota['severidad'] : 'menor';
    notes.push({ inicio, fin, tipo: typeof row.tipo === 'string' ? row.tipo.slice(0, 40) : 'otro', severidad, observacion: row.observacion.trim().slice(0, 600) });
  }
  return notes.sort((a, b) => SEVERIDADES.indexOf(a.severidad) - SEVERIDADES.indexOf(b.severidad) || a.inicio - b.inicio).slice(0, MAX_NOTES);
}

function parseAnswer(text: string): { resumen: string; notas: unknown } {
  // The object itself, whatever fence or sentence the model wrapped it in.
  const from = text.indexOf('{'), to = text.lastIndexOf('}');
  const json = from >= 0 && to > from ? text.slice(from, to + 1) : text.trim();
  const parsed = JSON.parse(json) as { resumen?: unknown; notas?: unknown };
  return { resumen: typeof parsed.resumen === 'string' ? parsed.resumen.slice(0, 2000) : '', notas: parsed.notas };
}

export class ApiError extends Error { status: number; constructor(status: number, message: string) { super(message); this.status = status; } }

async function google(url: string, key: string, init: RequestInit, timeout: number): Promise<Response> {
  const response = await fetch(url, { ...init, redirect: 'error', headers: { ...init.headers, 'x-goog-api-key': key }, signal: AbortSignal.timeout(timeout) });
  if (response.ok) return response;
  const detail = await response.json().then((body: { error?: { message?: string } }) => body.error?.message ?? '').catch(() => '');
  throw new ApiError(response.status, detail.replaceAll(key, '***').slice(0, 300));
}

function apiFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return `Gemini: se agotó la cuota de esta clave. El límite diario se reinicia a la medianoche del Pacífico. ${error.message}`;
    if (error.status === 401 || error.status === 403) return `Gemini rechazó la clave: revisala en Ajustes. ${error.message}`;
    return `Gemini respondió ${error.status}. ${error.message}`;
  }
  if (error instanceof Error && error.name === 'TimeoutError') return 'Gemini tardó demasiado. Probá con un tramo más corto.';
  return `No se pudo completar el análisis con Gemini.${error instanceof Error && /^Gemini/.test(error.message) ? ` ${error.message}` : ''}`;
}

export type Post = (url: string, key: string, body: string, timeout: number) => Promise<unknown>;
/** Reads the state of an interaction that runs in the background. */
export type Poll = (url: string, key: string) => Promise<unknown>;
type Interaction = { id?: string; status?: string; created?: string; updated?: string; steps?: { type?: string; content?: { type?: string; text?: string }[] }[]; usage?: { total_tokens?: number }; error?: { message?: string }; errors?: { message?: string; code?: string }[] };
/** How long a background interaction may run, and how often its state is read. */
const BACKGROUND_TIMEOUT = 25 * 60_000, POLL_EVERY = 2000;
/**
 * The last resort against a model that accepted the request and never works on it. It is long on purpose: an
 * interaction shows its steps only when it ends, so a short wait would also give up on a healthy analysis of a
 * long video. A saturated model is found before the video is sent, by `modelAvailable`.
 */
const STALL_AFTER = 8 * 60_000;
const moved = (interaction: Interaction) => (interaction.steps?.length ?? 0) > 1 || (!!interaction.updated && interaction.updated !== interaction.created);
const pollInteraction: Poll = async (url, key) => (await google(url, key, {}, 30_000)).json();

/** Whether a model answers right now. */
export type Probe = (key: string, modelo: string) => Promise<boolean>;
const PROBE_TIMEOUT = 15000, PROBE_MEMORY = 15 * 60_000, BUSY_MEMORY = 5 * 60_000, QUOTA_MEMORY = 60 * 60_000;
/** What this process learned about each model: until when it is left aside, and the last one that answered. */
const aside = new Map<string, { until: number; quota: boolean; message?: string }>(), answered = new Map<string, number>();
let lastGood: string | undefined;
/** The models left aside as saturated get another chance; the ones out of quota stay aside. */
function forgetBusyModels(): void { for (const [modelo, state] of aside) if (!state.quota) aside.delete(modelo); }
/** For tests: nothing remembered. */
export function forgetGeminiModels(): void { aside.clear(); answered.clear(); lastGood = undefined; }
/**
 * A one-word request before the video goes out: a saturated model answers 503 in a few seconds (or not at all),
 * while a background request to it would sit waiting for minutes. On the free tier the newest model is often
 * in that state. It costs one of the day's requests of that model (twenty on the free tier), so it is only sent
 * to a model that has not answered recently, and its answer is remembered. A rejected key is not hidden.
 */
const modelAvailable: Probe = async (key, modelo) => {
  if (modelo === lastGood || Date.now() - (answered.get(modelo) ?? 0) < PROBE_MEMORY) return true;
  try { await google(`${API}/v1beta/interactions`, key, { method: 'POST', body: JSON.stringify({ model: modelo, input: 'ok' }), headers: { 'Content-Type': 'application/json' } }, PROBE_TIMEOUT); }
  catch (error) {
    if (error instanceof ApiError && ![429, 500, 503, 504].includes(error.status)) throw error;
    aside.set(modelo, { until: Date.now() + (error instanceof ApiError && error.status === 429 ? QUOTA_MEMORY : BUSY_MEMORY), quota: error instanceof ApiError && error.status === 429, ...(error instanceof ApiError ? { message: error.message } : {}) });
    return false;
  }
  answered.set(modelo, Date.now());
  return true;
};

/** A model can think for minutes before its first byte, longer than fetch waits for headers. */
const longPost: Post = (url, key, body, timeout) => new Promise((done, fail) => {
  const request = httpsRequest(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body), 'x-goog-api-key': key } }, response => {
    const chunks: Buffer[] = [];
    response.on('data', chunk => chunks.push(chunk as Buffer));
    response.once('error', fail);
    response.once('end', () => {
      let parsed: { error?: { message?: string } } | undefined;
      try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* Reported by status below. */ }
      const status = response.statusCode ?? 0;
      if (status >= 200 && status < 300) done(parsed);
      else fail(new ApiError(status, (parsed?.error?.message ?? '').replaceAll(key, '***').slice(0, 300)));
    });
  });
  request.setTimeout(timeout, () => request.destroy(Object.assign(Error('timeout'), { name: 'TimeoutError' })));
  request.once('error', fail);
  request.end(body);
});

/**
 * Uploads the proxy, asks for structured notes and always removes the upload.
 * Agentic processing is what lets the model follow short motion; the plain
 * generateContent route samples one frame per second. It takes minutes, so the
 * interaction runs in the background and its state is read until it ends: a
 * request held open is cut by Google's gateway («Deadline expired», 504).
 */
export async function askGeminiApi(key: string, file: string, ask: string, post: Post = longPost, poll: Poll = pollInteraction, pause = POLL_EVERY, stall = STALL_AFTER, probe: Probe | null = post === longPost ? modelAvailable : null): Promise<Vision & { text: string }> {
  const bytes = await readFile(file);
  const start = await google(`${API}/upload/v1beta/files`, key, { method: 'POST', body: JSON.stringify({ file: { display_name: 'syka-video-watch' } }), headers: {
    'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start', 'X-Goog-Upload-Header-Content-Length': String(bytes.length), 'X-Goog-Upload-Header-Content-Type': 'video/mp4', 'Content-Type': 'application/json',
  } }, 60_000);
  const session = start.headers.get('x-goog-upload-url');
  if (!session) throw Error('Gemini no devolvió una sesión de subida.');
  const uploaded = await (await google(session, key, { method: 'POST', body: new Uint8Array(bytes), headers: { 'X-Goog-Upload-Offset': '0', 'X-Goog-Upload-Command': 'upload, finalize' } }, MODEL_TIMEOUT)).json() as { file: { name: string; uri: string; state?: string } };
  const remote = uploaded.file;
  try {
    let state = remote.state;
    for (const started = Date.now(); state === 'PROCESSING'; ) {
      if (Date.now() - started > MODEL_TIMEOUT) throw Error('Gemini tardó demasiado en procesar el video.');
      await new Promise(done => setTimeout(done, 2000));
      state = (await (await google(`${API}/v1beta/${remote.name}`, key, {}, 30_000)).json() as { state?: string }).state;
    }
    if (state && state !== 'ACTIVE') throw Error('Gemini no pudo procesar el video.');
    return await askModels(key, { type: 'video', uri: remote.uri, mime_type: 'video/mp4', processing: 'agentic' }, ask, post, poll, pause, stall, probe);
  } finally {
    await google(`${API}/v1beta/${remote.name}`, key, { method: 'DELETE' }, 30_000).catch(() => undefined);
  }
}

/**
 * A public YouTube link goes to Gemini as it is: Google reads the video on its side, so nothing is downloaded here
 * or uploaded there. The whole video is asked with agentic processing; a range needs the static mode, which is the
 * only one that takes start and end (one frame per second). If Google refuses agentic for a link, static is tried.
 */
export async function askGeminiLink(key: string, url: string, ask: string, range: { start?: number; end?: number } = {}, post: Post = longPost, poll: Poll = pollInteraction, pause = POLL_EVERY, stall = STALL_AFTER, probe: Probe | null = post === longPost ? modelAvailable : null): Promise<Vision & { text: string; modo: 'agentic' | 'static' }> {
  const clipped = range.start !== undefined || range.end !== undefined;
  const fixed = { type: 'static', ...(range.start !== undefined ? { start_offset: `${range.start}s` } : {}), ...(range.end !== undefined ? { end_offset: `${range.end}s` } : {}) };
  if (!clipped) {
    try { return { ...await askModels(key, { type: 'video', uri: url, processing: 'agentic' }, ask, post, poll, pause, stall, probe), modo: 'agentic' }; }
    // Refused (400) or failed on every model (503): measured 2026-11-12, agentic on a link ended in 503 on all four
    // models while the same models answered a moment later. Static is tried before giving the link up.
    catch (error) { if (!(error instanceof ApiError) || (error.status !== 400 && error.status !== 503)) throw error; forgetBusyModels(); }
  }
  return { ...await askModels(key, { type: 'video', uri: url, processing: fixed }, ask, post, poll, pause, stall, probe), modo: 'static' };
}

/** Asks the models in turn about one video part, in the background, and removes the stored interaction. */
async function askModels(key: string, video: Record<string, unknown>, ask: string, post: Post, poll: Poll, pause: number, stall: number, probe: Probe | null): Promise<Vision & { text: string }> {
  {
    const saturados: string[] = [];
    let quota: ApiError | undefined;
    // Always the best model first: one that was saturated or out of quota a moment ago is left aside for a few
    // minutes, unless that leaves none to ask. The last one that answered does not jump the queue, or a watch that
    // once fell to the lite model would stay on it.
    const fresh = API_MODELS.filter(modelo => (aside.get(modelo)?.until ?? 0) < Date.now());
    for (const modelo of fresh.length ? fresh : API_MODELS) {
      try {
        if (probe && !(await probe(key, modelo))) { saturados.push(modelo); continue; }
        let result = await post(`${API}/v1beta/interactions`, key, JSON.stringify({
          model: modelo, background: true,
          // No response_format: with agentic video a schema ends the interaction in «failed» (INTERNAL) about half the time,
          // in either of its shapes (measured 2026-11-10). The shape is asked for in words and checked when it comes back.
          input: [video, { type: 'text', text: ask + JSON_SHAPE }],
        }), MODEL_TIMEOUT) as Interaction;
        const interaction = result.id;
        try {
          for (const started = Date.now(); interaction && (result.status === 'in_progress' || result.status === 'requires_continuation');) {
            if (Date.now() - started > BACKGROUND_TIMEOUT) throw Object.assign(Error('timeout'), { name: 'TimeoutError' });
            // Google accepts a background request even when the model has no capacity, and leaves it waiting.
            if (Date.now() - started > stall && !moved(result)) throw new ApiError(503, `${modelo} no empezó a trabajar en ${Math.round(stall / 1000)} s.`);
            await new Promise(done => setTimeout(done, pause));
            result = await poll(`${API}/v1beta/interactions/${interaction}`, key) as Interaction;
          }
          const failure = result.errors?.map(item => item.message).filter(Boolean).join(' ') || result.error?.message || '';
          if (result.status && result.status !== 'completed') throw new ApiError(result.status === 'failed' || /overload|unavailable|saturat|high demand/i.test(failure) ? 503 : 500, `La interacción terminó en «${result.status}». ${failure.replaceAll(key, '***').slice(0, 200)}`.trim());
        } finally {
          // Google keeps a stored interaction for days: this one held the person's video analysis.
          if (interaction) {
            if (result.status === 'in_progress') await google(`${API}/v1beta/interactions/${interaction}/cancel`, key, { method: 'POST' }, 30_000).catch(() => undefined);
            await google(`${API}/v1beta/interactions/${interaction}`, key, { method: 'DELETE' }, 30_000).catch(() => undefined);
          }
        }
        const text = (result.steps ?? []).filter(step => step.type === 'model_output').flatMap(step => step.content ?? []).filter(part => part.type === 'text').map(part => part.text ?? '').join('');
        if (!text.trim()) throw Error('Gemini no devolvió notas.');
        lastGood = modelo; answered.set(modelo, Date.now()); aside.delete(modelo);
        return { text, resumen: '', notas: [], modelo, tokens: result.usage?.total_tokens, ...(saturados.length ? { saturados } : {}) };
      } catch (error) {
        // The day's quota is counted per model: one that ran out gives way to the next, like a saturated one.
        if (!(error instanceof ApiError) || (error.status !== 503 && error.status !== 429)) throw error;
        if (error.status === 429) quota = error;
        aside.set(modelo, { until: Date.now() + (error.status === 429 ? QUOTA_MEMORY : BUSY_MEMORY), quota: error.status === 429 });
        if (modelo === lastGood) lastGood = undefined;
        saturados.push(modelo);
      }
    }
    // Every model out of quota is the person's limit for today; anything else is Google's side and passes.
    if (API_MODELS.every(modelo => aside.get(modelo)?.quota)) throw new ApiError(429, quota?.message ?? API_MODELS.map(modelo => aside.get(modelo)?.message).find(Boolean) ?? '');
    throw new ApiError(503, `Ningún modelo completó el análisis (${saturados.join(', ')}): saturados o con un error de Google. Suele ser temporal; probá de nuevo en unos minutos.`);
  }
}

function accountCommand(env: Record<string, string>): string | undefined {
  const file = process.platform === 'win32' ? 'agy.exe' : 'agy';
  const managed = env.SYKA_CODEX_RUNTIME_DIR ? join(env.SYKA_CODEX_RUNTIME_DIR, '..', 'providers', 'antigravity-cli', file) : undefined;
  return [env.SYKA_ANTIGRAVITY_PATH, managed].find(path => path && existsSync(path)) ?? which('agy', { env, extraDirs: [] }) ?? undefined;
}

export function accountFailure(diagnostics: string): string {
  if (/quota|RESOURCE_EXHAUSTED|\b429\b/i.test(diagnostics)) return 'Gemini por tu cuenta de Google: se agotó la cuota por ahora.';
  if (/not logged|not authenticated|unauthenticated|authentication required|sign[ -]?in/i.test(diagnostics)) return 'Gemini por tu cuenta de Google: iniciá sesión en Antigravity desde Ajustes › Proveedores.';
  return 'Gemini por tu cuenta de Google no confirmó el análisis.';
}

export class VideoWatch {
  private readonly children = new Set<ChildProcess>();
  private busy = false;
  private closed = false;
  private readonly cwd: string;
  private readonly tools: Tools;
  constructor(cwd: string, tools: Tools) { this.cwd = cwd; this.tools = tools; }
  async close() { this.closed = true; await Promise.allSettled([...this.children].map(child => killTree(child))); }

  private run(binary: string, args: string[], options: { cwd?: string; timeout?: number; env?: Record<string, string> } = {}): Promise<{ code: number | null; out: string; err: string }> {
    return new Promise((done, fail) => {
      if (this.closed) { fail(Error('Análisis cancelado.')); return; }
      const child = spawn(binary, args, { cwd: options.cwd, env: options.env ?? this.tools.env, windowsHide: true, shell: false, stdio: ['ignore', 'pipe', 'pipe'] });
      this.children.add(child);
      let out = '', err = '';
      const timer = setTimeout(() => void killTree(child), options.timeout ?? 300_000);
      child.stdout!.setEncoding('utf8'); child.stderr!.setEncoding('utf8');
      child.stdout!.on('data', chunk => { out = (out + chunk).slice(-8_000_000); });
      child.stderr!.on('data', chunk => { err = (err + chunk).slice(-4_000_000); });
      child.once('error', error => { clearTimeout(timer); this.children.delete(child); fail(error); });
      child.once('close', code => { clearTimeout(timer); this.children.delete(child); done({ code, out, err }); });
    });
  }

  private async ffmpeg(args: string[]) {
    const result = await this.run(this.tools.ffmpeg!, ['-nostdin', '-hide_banner', ...args]);
    if (result.code !== 0) throw Error('FFmpeg no pudo procesar el video.');
    return result.err;
  }

  private async askAccount(command: string, dir: string, ask: string): Promise<Vision & { text: string }> {
    const request = `Abrí proxy.mp4 de esta carpeta con tu herramienta de lectura de archivos. No ejecutes comandos.\n\n${ask}`;
    const result = await this.run(command, ['-p', request, '--model', ACCOUNT_MODEL, '--output-format', 'stream-json', '--json-schema', JSON.stringify(SCHEMA)], { cwd: dir, timeout: MODEL_TIMEOUT });
    let final: { status?: string; response?: unknown; usage?: { total_tokens?: number } } | undefined;
    for (const line of result.out.split(/\r?\n/)) {
      try { const message = JSON.parse(line) as { event?: string; result?: typeof final }; if (message.event === 'result') final = message.result; } catch { /* Not an event line. */ }
    }
    if (final?.status !== 'SUCCESS' || typeof final.response !== 'string') throw Error(accountFailure(result.err));
    return { text: final.response, resumen: '', notas: [], modelo: ACCOUNT_MODEL, tokens: final.usage?.total_tokens };
  }

  async call(raw: unknown): Promise<{ output: unknown; images: ToolImage[] }> {
    if (this.busy) throw Error('Ya hay un análisis de video en curso.');
    if (!this.tools.ffmpeg || !this.tools.ffprobe) throw Error('Falta FFmpeg o FFprobe para analizar el video.');
    const args = (raw ?? {}) as { path?: unknown; start?: unknown; end?: unknown; modo?: unknown; pregunta?: unknown };
    if (typeof args.path !== 'string' || !args.path.trim()) throw Error('Indicá la ruta del video.');
    if (typeof args.modo !== 'string' || !MODOS.includes(args.modo)) throw Error('modo: estilo, qa, contenido o indice.');
    const modo = args.modo as Modo;
    const source = await realpath(isAbsolute(args.path) ? args.path : resolve(this.cwd, args.path)).catch(() => { throw Error(`No encuentro el video en ${args.path}.`); });
    if (!(await stat(source)).isFile()) throw Error(`${args.path} no es un archivo.`);
    this.busy = true;
    const dir = join(this.tools.env?.TEMP ?? tmpdir(), `syka-video-watch-${randomUUID()}`);
    try {
      await mkdir(dir, { recursive: true });
      // Gemini takes one window per request; a longer video is watched window after window and merged.
      const total = await this.seconds(source);
      const start = typeof args.start === 'number' ? Math.min(Math.max(args.start, 0), total) : 0;
      const end = typeof args.end === 'number' ? Math.min(args.end, total) : total;
      if (end - start <= MAX_WINDOW) return await this.watch(source, args, modo, dir);
      const parts: { output: unknown; images: ToolImage[] }[] = [];
      for (let from = start; from < end - 0.5; from += MAX_WINDOW) parts.push(await this.watch(source, { ...args, start: from, end: Math.min(from + MAX_WINDOW, end) }, modo, dir));
      return mergeWatches(parts);
    } finally {
      this.busy = false;
      await rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  /**
   * A public YouTube link watched by Gemini where it is, with the person's key: nothing is downloaded. There is no
   * local file, so there are no measured cuts or silences and no frames to confirm on. When there is no key, or
   * Google does not take the link (private, unlisted, over the day's hours), it says why: the caller downloads instead.
   */
  async callLink(url: string, raw: unknown, ask: typeof askGeminiLink = askGeminiLink): Promise<{ output: unknown; images: ToolImage[] } | { sinEnlace: string }> {
    const args = (raw ?? {}) as { start?: unknown; end?: unknown; modo?: unknown; pregunta?: unknown };
    const { apiKey } = access;
    if (typeof args.modo !== 'string' || !MODOS.includes(args.modo)) throw Error('modo: estilo, qa, contenido o indice.');
    if (!apiKey) return { sinEnlace: 'No hay una clave de Gemini cargada en Ajustes › Análisis de video: mirar YouTube sin descargar necesita la clave.' };
    if (this.busy) throw Error('Ya hay un análisis de video en curso.');
    const start = typeof args.start === 'number' && args.start > 0 ? args.start : undefined, end = typeof args.end === 'number' && args.end > (start ?? 0) ? args.end : undefined;
    const text = [BRIEFS[args.modo as Modo], typeof args.pregunta === 'string' ? `Lo que importa en este análisis: ${args.pregunta.slice(0, 600)}` : '',
      `inicio y fin son números en SEGUNDOS totales contados desde el principio de lo que ves, que es el segundo 0: dos minutos y cinco segundos se escribe 125, nunca 2.05 ni 2:05. Máximo ${MAX_NOTES} notas, en castellano, describiendo solo lo que realmente ves u oís.`].filter(Boolean).join('\n\n');
    this.busy = true;
    try {
      const vision = await ask(apiKey, url, text, { ...(start !== undefined ? { start } : {}), ...(end !== undefined ? { end } : {}) });
      let answer: ReturnType<typeof parseAnswer>;
      try { answer = parseAnswer(vision.text); }
      catch { return { sinEnlace: `Gemini (${vision.modelo}) respondió en un formato que no se pudo leer: ${vision.text.length} caracteres, termina en «${vision.text.slice(-80).replace(/s+/g, ' ')}».` }; }
      return { output: { video: { enlace: url, inicio: start ?? 0, ...(end !== undefined ? { fin: end } : {}), audio: true }, mediciones: null,
        vista: { via: 'enlace', modelo: vision.modelo, procesamiento: vision.modo, audio: true, ...(vision.tokens ? { tokens: vision.tokens } : {}), ...(vision.saturados ? { saturados: vision.saturados } : {}) },
        resumen: answer.resumen, // Gemini counts from the start of the stretch it was given (measured 2026-11-12: a 600-780 s range came back as 10-160 s),
        // so the start is added: the notes are in the times of the original video.
        notas: normalizeNotes(clockTimes(answer.notas, start, end), start ?? 0, end ?? Number.MAX_SAFE_INTEGER, 1), evidencia: [],
        aviso: 'Gemini miró el video en YouTube, sin descargarlo: no hay cortes ni silencios medidos ni cuadros para confirmar, y los tiempos son aproximados. Sirve para decidir qué tramo conviene; antes de cortar o copiar algo, descargá ese tramo con syka_reference_video y medí el archivo.' }, images: [] };
    } catch (error) { return { sinEnlace: error instanceof ApiError || (error instanceof Error && error.name === 'TimeoutError') ? apiFailure(error) : `Gemini: ${error instanceof Error ? error.message.slice(0, 300) : 'error desconocido'}` }; }
    finally { this.busy = false; }
  }

  private async seconds(source: string): Promise<number> {
    const probe = await this.run(this.tools.ffprobe!, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', source]);
    const total = Number((JSON.parse(probe.out || '{}') as { format?: { duration?: string } }).format?.duration);
    if (probe.code !== 0 || !Number.isFinite(total) || total <= 0) throw Error('No se pudo leer ese archivo como video.');
    return total;
  }

  /** The same shot detector as syka_reference_video, so both tools give the same cuts; ffmpeg's scdet when the frames cannot be read. */
  private async cuts(source: string, start: number, seconds: number, window: string[], stream: Parameters<typeof pictureOf>[0]): Promise<{ t: number; score: number; tipo?: string }[]> {
    const picture = pictureOf(stream);
    if (picture && this.tools.ffmpeg) {
      try {
        const track = await readFrameTrack({ ffmpeg: this.tools.ffmpeg, source, offset: start, duration: seconds, picture, env: this.tools.env, child: (process, running) => { if (running) this.children.add(process); else this.children.delete(process); } });
        if (this.closed) throw Error('Análisis cancelado.');
        if (track.length > 2) return detectShots(track).slice(1).map(shot => ({ t: Math.round((start + shot.start) * 100) / 100, score: shot.strength, ...(shot.transition === 'cut' ? {} : { tipo: shot.transition }) })).slice(0, MAX_CUTS);
      } catch (error) { if (this.closed) throw error; }
    }
    return parseCuts(await this.ffmpeg([...window, '-an', '-vf', `scale=640:-2,scdet=threshold=${CUT_THRESHOLD}`, '-f', 'null', '-']), start);
  }

  private async watch(source: string, args: { start?: unknown; end?: unknown; pregunta?: unknown }, modo: Modo, dir: string) {
    const probe = await this.run(this.tools.ffprobe!, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,avg_frame_rate,r_frame_rate', '-of', 'json', source]);
    const info = JSON.parse(probe.out || '{}') as { format?: { duration?: string }; streams?: { codec_type?: string; width?: number; height?: number; avg_frame_rate?: string; r_frame_rate?: string }[] };
    const total = Number(info.format?.duration);
    if (probe.code !== 0 || !Number.isFinite(total) || total <= 0 || !info.streams?.some(stream => stream.codec_type === 'video')) throw Error('No se pudo leer ese archivo como video.');
    const start = typeof args.start === 'number' ? Math.min(Math.max(args.start, 0), total) : 0;
    const end = typeof args.end === 'number' ? Math.min(args.end, total) : total;
    if (end <= start) throw Error('El tramo pedido está vacío.');
    if (end - start > MAX_WINDOW) throw Error(`Analizá tramos de hasta ${MAX_WINDOW / 60} minutos con start y end.`);
    const seconds = end - start, audio = info.streams.some(stream => stream.codec_type === 'audio');
    const window = ['-ss', String(start), '-t', String(seconds), '-i', source];

    const cortes = await this.cuts(source, start, seconds, window, info.streams.find(stream => stream.codec_type === 'video'));
    const silenceLog = audio ? await this.ffmpeg([...window, '-vn', '-af', 'silencedetect=noise=-35dB:d=0.4', '-f', 'null', '-']) : '';
    const mediciones = { cortes, silencios: parseSilences(silenceLog, start, end) };
    const video = { inicio: start, fin: end, duracion: Math.round(seconds * 100) / 100, audio };

    const { apiKey } = access;
    const command = !apiKey && access.account ? accountCommand(this.tools.env ?? {}) : undefined;
    if (!apiKey && !command) return { output: { video, mediciones, vista: null, aviso: access.account
      ? 'No se encontró Antigravity CLI. Se devolvieron solo las mediciones locales.'
      : 'El análisis con Gemini no está activado: la persona puede cargar una clave o activar su cuenta de Google en Ajustes › Análisis de video. Se devolvieron solo las mediciones locales.' }, images: [] };

    const slow = !apiKey && modo !== 'contenido' && modo !== 'indice' && seconds <= SLOW_MAX_SECONDS ? SLOW_FACTOR : 1;
    const proxy = join(dir, 'proxy.mp4');
    await this.ffmpeg(['-y', ...window, '-vf', `${slow > 1 ? `setpts=${slow}*PTS,` : ''}scale=-2:'min(720,ih)'`, '-c:v', 'libx264', '-crf', '28', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
      ...(apiKey && audio ? ['-c:a', 'aac', '-b:a', '96k'] : ['-an']), '-movflags', '+faststart', proxy]);
    if ((await stat(proxy)).size > MAX_PROXY_BYTES) throw Error('El tramo es demasiado pesado: analizá uno más corto con start y end.');

    const ask = prompt(modo, typeof args.pregunta === 'string' ? args.pregunta.slice(0, 600) : undefined, seconds * slow, slow, Boolean(apiKey && audio));
    let vision: Vision & { text: string };
    try {
      vision = apiKey ? await askGeminiApi(apiKey, proxy, ask) : await this.askAccount(command!, dir, ask);
    } catch (error) {
      return { output: { video, mediciones, vista: null, error: apiKey ? apiFailure(error) : error instanceof Error ? error.message : 'No se pudo analizar.', aviso: 'No se reintentó ni se cambió de ruta. Las mediciones locales son válidas.' }, images: [] };
    }

    let answer: ReturnType<typeof parseAnswer>;
    try { answer = parseAnswer(vision.text); }
    catch { return { output: { video, mediciones, vista: null, error: 'Gemini respondió en un formato que no se pudo leer.' }, images: [] }; }
    const notas = normalizeNotes(answer.notas, start, end, slow);

    const images: ToolImage[] = [], evidencia: { nota: number; t: number; ref: string }[] = [];
    const shown: number[] = [];
    for (const [index, nota] of notas.entries()) {
      const t = Math.min(nota.inicio + Math.min((nota.fin - nota.inicio) / 2, 0.5), Math.max(total - 0.05, 0));
      if (shown.length >= MAX_FRAMES || shown.some(other => Math.abs(other - t) < MIN_FRAME_SPACING)) continue;
      shown.push(t);
      const file = join(dir, `nota-${index}.jpg`);
      await this.ffmpeg(['-y', '-ss', String(t), '-i', source, '-map', '0:v:0', '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '4', file]).catch(() => undefined);
      if (!existsSync(file)) continue;
      const ref = `nota-${index}-${t.toFixed(2)}s`;
      images.push({ mediaType: 'image/jpeg', data: (await readFile(file)).toString('base64'), ref });
      evidencia.push({ nota: index, t: Math.round(t * 100) / 100, ref });
    }
    return { output: { video, mediciones,
      vista: { via: apiKey ? 'api' : 'cuenta', modelo: vision.modelo, audio: Boolean(apiKey && audio), camaraLenta: slow, ...(vision.tokens ? { tokens: vision.tokens } : {}), ...(vision.saturados ? { saturados: vision.saturados } : {}) },
      resumen: answer.resumen, notas, evidencia,
      aviso: 'Notas de Gemini, no mediciones. Confirmá cada una en su imagen antes de tocar nada; los textos chicos y los tiempos pueden estar mal. Para cortar usá mediciones.' }, images };
  }
}
