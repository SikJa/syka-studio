// Syka's own listening: Earshot's calibrated match (github.com/Leonxlnx/earshot, MIT, Copyright (c) 2026 Leon Lin)
// ported to Node. Same CLAP checkpoint (laion/larger_clap_general, Apache-2.0) in its ONNX conversion, run by
// onnxruntime: no Python, no PyTorch. The method is Earshot's, step by step:
//   - a description is embedded through five templates, averaged and renormalised;
//   - a sound is decoded to 48 kHz mono; up to 10 s it is one window, longer ones are 10 s windows every 5 s (at
//     most six, evenly spaced) whose embeddings are averaged;
//   - the cosine is calibrated against a vocabulary of 322 descriptions: the bias of each description (its mean
//     cosine over reference recordings) is removed, and the result is expressed as a z among the vocabulary for
//     that sound. Verdicts are bands of z: strong >= 3, plausible >= 2.5, weak >= 2, else no match.
// vocab.json and vocab_stats.json are Earshot's data files, unchanged.
//
// Measured against the original on 48 sounds and 12 descriptions (288 pairs): with 16-bit weights the z agrees
// to 0.001 on average and 287 verdicts are the same; with 8-bit weights the mean difference is 0.08 and 279 are.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AutoProcessor, AutoTokenizer, ClapAudioModelWithProjection, ClapTextModelWithProjection, env } from '@huggingface/transformers';
import { fft, hannSymmetric, resample, welch } from './signal.mjs';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
export const MODEL = 'Xenova/larger_clap_general';
export const DTYPE = process.env.SYKA_LISTEN_DTYPE || 'fp16';
// The two halves can run different variants: the text half is where 8-bit weights cost accuracy.
export const TEXT_DTYPE = process.env.SYKA_LISTEN_TEXT_DTYPE || DTYPE, AUDIO_DTYPE = process.env.SYKA_LISTEN_AUDIO_DTYPE || DTYPE;
const SR = 48000, WIN = 10, HOP = 5, MAX_WIN = 6;
const VERDICTS = [[3.0, 'strong'], [2.5, 'plausible'], [2.0, 'weak']];
/** Where the models and the vocabulary cache live: next to the engine unless the host names other folders. */
export const MODELS_DIR = process.env.SYKA_LISTEN_MODELS || here('./models/'), CACHE_DIR = process.env.SYKA_LISTEN_CACHE || here('./cache/');
env.cacheDir = MODELS_DIR;
// Nothing is fetched while listening: the models are downloaded once, by the install step, with SYKA_LISTEN_DOWNLOAD=1.
env.allowRemoteModels = process.env.SYKA_LISTEN_DOWNLOAD === '1';

const data = name => JSON.parse(readFileSync(here(`./data/${name}`), 'utf8'));
const vocabFile = data('vocab.json'), stats = data('vocab_stats.json');
const TEMPLATES = vocabFile.templates;
const NAMES = Object.values(vocabFile.categories).flat();
const CATEGORY = Object.fromEntries(Object.entries(vocabFile.categories).flatMap(([category, terms]) => terms.map(term => [term, category])));
const MEAN = Float32Array.from(stats.mean);

const unit = vector => { let sum = 0; for (const value of vector) sum += value * value; const norm = Math.sqrt(sum) + 1e-12; return vector.map(value => value / norm); };
const dot = (a, b) => { let sum = 0; for (let i = 0; i < a.length; i++) sum += a[i] * b[i]; return sum; };
const meanOf = vectors => { const out = new Float32Array(vectors[0].length); for (const v of vectors) for (let i = 0; i < out.length; i++) out[i] += v[i] / vectors.length; return out; };

let models;
async function load() {
  models ??= Promise.all([
    AutoTokenizer.from_pretrained(MODEL), ClapTextModelWithProjection.from_pretrained(MODEL, { dtype: TEXT_DTYPE }),
    AutoProcessor.from_pretrained(MODEL), ClapAudioModelWithProjection.from_pretrained(MODEL, { dtype: AUDIO_DTYPE }),
  ]).then(([tokenizer, text, processor, audio]) => ({ tokenizer, text, processor, audio }));
  return models;
}

/** (n, 512) unit vectors of raw strings. One string per call: in a padded batch the ONNX text model lets the padding
 *  leak into the shorter strings (measured: cosine 0.94 with the original instead of 1.0000). */
async function embedStrings(strings) {
  const { tokenizer, text } = await load();
  const out = [];
  for (const string of strings) out.push(unit(Float32Array.from((await text(tokenizer([string], { truncation: true }))).text_embeds.data)));
  return out;
}

/** Each phrase through every template, averaged and renormalised: Earshot's Vocab.embed_text. */
export async function embedText(phrases) {
  const raw = await embedStrings(phrases.flatMap(phrase => TEMPLATES.map(template => template.replace('{}', phrase))));
  return phrases.map((_, i) => unit(meanOf(raw.slice(i * TEMPLATES.length, (i + 1) * TEMPLATES.length))));
}

export function decode(file) {
  const run = spawnSync(FFMPEG, ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1024 * 1024 * 1024 });
  if (run.status !== 0) throw Error(`ffmpeg could not read ${file}: ${(run.stderr?.toString() || run.error?.message || '').slice(0, 200)}`);
  return new Float32Array(run.stdout.buffer.slice(run.stdout.byteOffset, run.stdout.byteOffset + run.stdout.byteLength));
}

/** Earshot's spans_for, in samples. */
function spans(length) {
  const w = WIN * SR, h = HOP * SR;
  if (length <= w) return [[0, length]];
  const starts = [];
  for (let s = 0; s <= length - w; s += h) starts.push(s);
  if ((length - w) % h) starts.push(length - w);
  const chosen = starts.length > MAX_WIN ? Array.from({ length: MAX_WIN }, (_, i) => starts[Math.round(i * (starts.length - 1) / (MAX_WIN - 1))]) : starts;
  return chosen.map(start => [start, start + w]);
}

/** One sound as a 512 unit vector: the mean of its windows. */
export async function embedSamples(samples) {
  const { processor, audio } = await load();
  const windows = [];
  for (const [start, end] of spans(samples.length)) {
    let segment = samples.subarray(start, end);
    if (segment.length < 480) { const padded = new Float32Array(480); padded.set(segment); segment = padded; }
    const { audio_embeds } = await audio(await processor(segment));
    windows.push(unit(Float32Array.from(audio_embeds.data)));
  }
  return unit(meanOf(windows));
}
export const embedFile = async file => embedSamples(decode(file));

let vocabulary;
/** The 322 vocabulary embeddings: computed once per model variant and kept on disk. */
async function vocab() {
  if (vocabulary) return vocabulary;
  const key = createHash('sha1').update(JSON.stringify([MODEL, TEXT_DTYPE, TEMPLATES, NAMES, 'one string per call'])).digest('hex').slice(0, 16);
  const file = join(CACHE_DIR, `vocab-${key}.json`);
  let E;
  if (existsSync(file)) E = JSON.parse(readFileSync(file, 'utf8')).map(row => Float32Array.from(row));
  else { E = await embedText(NAMES); mkdirSync(CACHE_DIR, { recursive: true }); writeFileSync(file, JSON.stringify(E.map(row => Array.from(row, value => Number(value.toFixed(6)))))); }
  vocabulary = { E, bias: E.map(row => dot(row, MEAN)) };
  return vocabulary;
}

/** Embeds the vocabulary if it is not on disk yet: the install step calls it so the first ranking is not the slow one. */
export const warmVocabulary = async () => { await vocab(); };

const verdict = z => VERDICTS.find(([threshold]) => z >= threshold)?.[1] ?? 'no match';

/** Earshot's Vocab.calibrate + scores (method 'both') for one sound and several descriptions. */
export async function score(audioEmbedding, queries) {
  const { E, bias } = await vocab();
  const U = E.map((row, i) => dot(audioEmbedding, row) - bias[i]);
  const mu = U.reduce((sum, value) => sum + value, 0) / U.length;
  const sd = Math.sqrt(U.reduce((sum, value) => sum + (value - mu) ** 2, 0) / U.length) + 1e-9;
  const Q = await embedText(queries);
  const order = U.map((value, i) => [(value - mu) / sd, i]).sort((a, b) => b[0] - a[0]);
  const closest = order.filter(([, i]) => !['quality', 'production'].includes(CATEGORY[NAMES[i]])).slice(0, 4).map(([z, i]) => ({ term: NAMES[i], category: CATEGORY[NAMES[i]], z: Number(z.toFixed(2)) }));
  return {
    closest,
    results: queries.map((query, j) => {
      const cosine = dot(audioEmbedding, Q[j]), u = cosine - dot(Q[j], MEAN), z = (u - mu) / sd;
      return { query, cosine: Number(cosine.toFixed(3)), z: Number(z.toFixed(2)), percentile: Number((100 * U.filter(value => value < u).length / U.length).toFixed(1)), rank_in_vocab: U.filter(value => value > u).length + 1, vocab_size: U.length, verdict: verdict(z) };
    }),
  };
}

/** rank: several files against one description, best first. */
export async function rank(query, files) {
  const rows = [];
  for (const file of files) {
    const scored = await score(await embedFile(file), [query]);
    rows.push({ path: file, ...scored.results[0], sounds_most_like: `${scored.closest[0].term} (z ${scored.closest[0].z >= 0 ? '+' : ''}${scored.closest[0].z})` });
  }
  return rows.sort((a, b) => b.z - a.z);
}

// ---------------------------------------------------------------------------------------------- real or synthesized
// Earshot's realness (earshot/realness.py): p_real = sigmoid(fusion over a standardised logistic head on the CLAP
// embedding). A sound up to 6 s is judged whole; a longer one in 4 s windows whose p_real are averaged, with the
// file-level thresholds. The signal head has fusion weight 0 in the shipped model, so it does not vote; the
// pure-tone rule overrides the model for a bare test tone.
const REALNESS = data('realness_model.json');
const dbOf = value => 20 * Math.log10(Math.max(value, 1e-12));
function liftQuiet(x) {
  if (!x.length) return x;
  let sum = 0, peak = 0; for (const v of x) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
  const rms = dbOf(Math.sqrt(sum / x.length)), pk = dbOf(peak), gain = Math.min(-30 - rms, -1 - pk);
  if (pk < -80 || gain <= 0) return x;
  const k = 10 ** (gain / 20); return x.map(v => v * k);
}
const audible = x => { let sum = 0; for (const v of x) sum += v * v; return x.length > 0 && dbOf(Math.sqrt(sum / x.length)) > REALNESS.silent_db; };
function clapLogit(embedding) {
  const head = REALNESS.heads.clap; let logit = head.intercept;
  for (let i = 0; i < embedding.length; i++) { const v = Math.min(Math.max(embedding[i], head.clip[0][i]), head.clip[1][i]); logit += ((v - head.mean[i]) / head.scale[i]) * head.coef[i]; }
  return logit;
}
/** Earshot's pure-tone rule: a bare, dead-steady tone (a test tone, a naked oscillator) is outside what the model was
 *  trained on, so it is decided by rule. `clip` is mono at 32 kHz. */
export function pureTone(clip) {
  let peak = 0; for (const v of clip) peak = Math.max(peak, Math.abs(v));
  if (clip.length < 2048 || peak < 1e-7) return false;
  const y = Float64Array.from(clip, v => v / (peak + 1e-12)), hz = 32000 / 2048;
  const P = Array.from(welch(y, 2048)).filter((_, k) => k * hz >= 40 && k * hz <= 15000).map(v => v + 1e-30).sort((a, b) => a - b);
  const top = Math.max(1, Math.trunc(0.01 * P.length));
  const lineShare = P.slice(-top).reduce((s, v) => s + v, 0) / P.reduce((s, v) => s + v, 0);
  let square = 0, nonzero = 0; for (const v of y) if (v !== 0) { square += v * v; nonzero++; }
  const crest = nonzero ? 20 * Math.log10(1 / (Math.sqrt(square / nonzero) + 1e-12)) : 0;
  if (lineShare < 0.9 || crest > 4.5) return false;
  // short-time spectra: the frames where one peak (the Hann main lobe, +-2 bins) holds over half of the energy
  const window = hannSymmetric(1024), frames = 1 + Math.floor((y.length - 1024) / 256), bin = 32000 / 1024, lo = Math.ceil(40 / bin), hi = Math.floor(15000 / bin), cols = hi - lo + 1;
  const re = new Float64Array(1024), im = new Float64Array(1024), energy = new Float64Array(frames), tonalShare = new Float64Array(frames), cents = new Float64Array(frames);
  for (let f = 0; f < frames; f++) {
    for (let i = 0; i < 1024; i++) { re[i] = y[f * 256 + i] * window[i]; im[i] = 0; }
    fft(re, im);
    const S = new Float64Array(cols); let sum = 0, at = 0;
    for (let c = 0; c < cols; c++) { const k = lo + c; S[c] = re[k] * re[k] + im[k] * im[k] + 1e-30; sum += S[c]; if (S[c] > S[at]) at = c; }
    at = Math.min(cols - 3, Math.max(2, at));
    energy[f] = 10 * Math.log10(sum); tonalShare[f] = (S[at - 2] + S[at - 1] + S[at] + S[at + 1] + S[at + 2]) / sum;
    const a = Math.log(S[at - 1]), b = Math.log(S[at]), c = Math.log(S[at + 1]);
    cents[f] = 1200 * Math.log2(Math.max((lo + at) * bin + 0.5 * (a - c) / (a - 2 * b + c - 1e-12) * bin, 20));
  }
  let loudest = -Infinity; for (const e of energy) loudest = Math.max(loudest, e);
  const tonal = Array.from(energy, (e, f) => e > loudest - 50 && tonalShare[f] > 0.5), active = Array.from(energy).filter(e => e > loudest - 50).length;
  if (tonal.filter(Boolean).length / Math.max(1, active) < 0.95) return false;
  const bends = []; for (let f = 0; f + 2 < frames; f++) if (tonal[f] && tonal[f + 1] && tonal[f + 2]) bends.push(Math.abs(cents[f + 2] - 2 * cents[f + 1] + cents[f]));
  return bends.length < 4 || Math.log10(bends.sort((a, b) => a - b)[bends.length >> 1] + 0.01) <= -1;
}

export async function realnessOf(samples) {
  const x = liftQuiet(samples), sr = SR, win = REALNESS.win_s * sr;
  let clips;
  if (x.length <= REALNESS.long_s * sr) clips = [[0, x]];
  else {
    clips = []; for (let s = 0; s + win <= x.length; s += win) clips.push([s / sr, x.subarray(s, s + win)]);
    const last = x.length - win; if ((x.length - win) % win && !(clips.length > 1 && last / sr - clips.at(-1)[0] < 0.25)) clips.push([last / sr, x.subarray(last)]);
  }
  const x32 = resample(x, SR, 32000), long = clips.length > 1, total = x.length / sr;
  const segments = [];
  for (const [start, clip] of clips) {
    const segment = { start: Number(start.toFixed(3)), end: Number(Math.min(start + (long ? REALNESS.win_s : total), total).toFixed(3)) };
    if (!audible(clip)) { segments.push({ ...segment, p_real: null, verdict: 'silent' }); continue; }
    const logit = clapLogit(await embedSamples(clip));
    const s = REALNESS.fusion.intercept + REALNESS.fusion.coef[0] * logit;
    const tone = pureTone(x32.subarray(Math.round(start * 32000), Math.round((start + clip.length / sr) * 32000)));
    const p = tone ? Math.min(1 / (1 + Math.exp(-s)), 0.03) : 1 / (1 + Math.exp(-s));
    segments.push({ ...segment, p_real: Number(p.toFixed(3)), ...(tone ? { tone: true } : {}) });
  }
  const scored = segments.filter(segment => segment.p_real !== null);
  if (!scored.length) return { p_real: null, verdict: 'silent', windows: long, segments };
  const p = scored.reduce((sum, segment) => sum + segment.p_real, 0) / scored.length;
  const t = long ? REALNESS.file_thresholds : REALNESS.thresholds;
  return { p_real: Number(p.toFixed(3)), verdict: p >= t.hi ? 'real or pro-produced' : p <= t.lo ? 'likely code-synthesized' : 'uncertain', thresholds: { lo: t.lo, hi: t.hi }, window_thresholds: { lo: REALNESS.thresholds.lo, hi: REALNESS.thresholds.hi }, windows: long, segments };
}
export const realness = async file => realnessOf(decode(file));
