// Signal measurements for Syka's own listening, in plain Node: what a loudness meter, a spectrum analyser, an onset
// detector and a cut detector say about a film. No models here.
//
// It follows Earshot (github.com/Leonxlnx/earshot, MIT, Copyright (c) 2026 Leon Lin) measurement by measurement
// (earshot/features.py, earshot/profile.py, earshot/video.py), and where Earshot calls librosa (ISC) and scipy (BSD-3)
// it follows their definitions: BS.1770 loudness, 4x oversampled true peak, Welch spectrum, mel spectral flux onsets,
// the dynamic-programming beat tracker. ffmpeg decodes and resamples (soxr, as Earshot does).
import { spawnSync } from 'node:child_process';

export const SR = 48000, HR = 22050, HOP = 256, E2 = 0.002;
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || FFMPEG.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1');
const LOSSY = new Set(['aac', 'mp3', 'mp2', 'opus', 'vorbis', 'wmav2', 'ac3', 'eac3']);
const BIG = 2 * 1024 * 1024 * 1024 - 1;

export const dbOf = (value, floor = 1e-12) => 20 * Math.log10(Math.max(value, floor));
const floats = buffer => new Float32Array(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength - (buffer.byteLength % 4)));

/** ffprobe summary: audio codec, channels, whether it is lossy, duration, picture size and frame rate. */
export function probe(path) {
  const run = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,sample_rate,channels,bit_rate,width,height,r_frame_rate:stream_disposition=attached_pic:format=duration,bit_rate', '-of', 'json', path], { encoding: 'utf8' });
  let json = {};
  try { json = JSON.parse(run.stdout || '{}'); } catch { return { probe_error: 'ffprobe gave no JSON' }; }
  const streams = json.streams ?? [];
  const audio = streams.find(stream => stream.codec_type === 'audio') ?? {};
  const video = streams.find(stream => stream.codec_type === 'video' && !stream.disposition?.attached_pic);
  const result = { codec: audio.codec_name ?? null, channels: Number(audio.channels ?? 0), lossy: LOSSY.has(audio.codec_name), duration: Number(Number(json.format?.duration ?? 0).toFixed(3)), has_video: Boolean(video) };
  if (video) {
    const [num, den] = String(video.r_frame_rate ?? '0/1').split('/').map(Number);
    result.video = { width: video.width, height: video.height, fps: den ? Number((num / den).toFixed(3)) : null };
  }
  return result;
}

function ffmpeg(args, input) {
  const run = spawnSync(FFMPEG, ['-v', 'error', '-nostdin', ...args], { maxBuffer: BIG, input });
  if (run.status !== 0 || !run.stdout?.length) throw Error(`ffmpeg: ${(run.stderr?.toString() || run.error?.message || 'no output').trim().split('\n').pop().slice(0, 200)}`);
  return run.stdout;
}

/** Both channels at 48 kHz with their true levels: a mono source is duplicated at unity gain. */
export function decodeStereo(path, channels = probe(path).channels) {
  const mono = channels === 1;
  const x = floats(ffmpeg(['-i', path, '-vn', '-f', 'f32le', '-acodec', 'pcm_f32le', '-ac', mono ? '1' : '2', '-ar', String(SR), '-']));
  if (mono) return { left: x, right: x };
  const n = x.length >> 1, left = new Float32Array(n), right = new Float32Array(n);
  for (let i = 0; i < n; i++) { left[i] = x[2 * i]; right[i] = x[2 * i + 1]; }
  return { left, right };
}

/** ffmpeg's mono downmix at 48 kHz: the input convention of the models. */
export const decodeMono = path => floats(ffmpeg(['-i', path, '-vn', '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-']));

/** Mono samples to another rate with soxr, as Earshot's audio.resample. */
export function resample(samples, from, to) {
  if (from === to) return samples;
  const input = Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength);
  const run = spawnSync(FFMPEG, ['-v', 'error', '-f', 'f32le', '-ar', String(from), '-ac', '1', '-i', '-', '-af', `aresample=${to}:resampler=soxr`, '-f', 'f32le', '-'], { maxBuffer: BIG, input });
  if (run.status !== 0) throw Error(`ffmpeg could not resample: ${(run.stderr?.toString() || run.error?.message || '').slice(0, 200)}`);
  return floats(run.stdout);
}

export const meanChannels = (left, right) => { const m = new Float32Array(left.length); for (let i = 0; i < m.length; i++) m[i] = (left[i] + right[i]) / 2; return m; };

// ------------------------------------------------------------------------------------------------------------ FFT
const plans = new Map();
/** In-place forward FFT of a power-of-two length. */
export function fft(re, im) {
  const n = re.length;
  let plan = plans.get(n);
  if (!plan) {
    const levels = Math.log2(n);
    if (!Number.isInteger(levels)) throw Error(`FFT of length ${n}: it has to be a power of two`);
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), rev = new Uint32Array(n);
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
    for (let i = 1; i < n; i++) rev[i] = (rev[i >> 1] >> 1) | ((i & 1) << (levels - 1));
    plans.set(n, plan = { cos, sin, rev });
  }
  const { cos, sin, rev } = plan;
  for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2, step = n / size;
    for (let i = 0; i < n; i += size) for (let j = i, k = 0; j < i + half; j++, k += step) {
      const tre = re[j + half] * cos[k] + im[j + half] * sin[k], tim = -re[j + half] * sin[k] + im[j + half] * cos[k];
      re[j + half] = re[j] - tre; im[j + half] = im[j] - tim; re[j] += tre; im[j] += tim;
    }
  }
}
const hannPeriodic = n => Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
export const hannSymmetric = n => Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)));

export function percentile(values, p) {
  const sorted = Float64Array.from(values).sort();
  if (!sorted.length) return NaN;
  const at = (sorted.length - 1) * p / 100, low = Math.floor(at), high = Math.min(sorted.length - 1, low + 1);
  return sorted[low] + (sorted[high] - sorted[low]) * (at - low);
}
export const energyMean = levels => levels.length ? 10 * Math.log10(levels.reduce((sum, level) => sum + 10 ** (level / 10), 0) / levels.length) : null;

// ------------------------------------------------------------------------------------------------------- loudness
/** Running sum of the K-weighted power of both channels (BS.1770 at 48 kHz): every loudness curve is read from it. */
export function kPrefix(left, right) {
  const n = left.length, p = new Float64Array(n + 1);
  const b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], a1 = [1.0, -1.69065929318241, 0.73248077421585];
  const b2 = [1.0, -2.0, 1.0], a2 = [1.0, -1.99004745483398, 0.99007225036621];
  for (const channel of [left, right]) {
    let s1 = 0, s2 = 0, t1 = 0, t2 = 0;
    for (let i = 0; i < n; i++) {
      const x = channel[i], y1 = b1[0] * x + s1;
      s1 = b1[1] * x - a1[1] * y1 + s2; s2 = b1[2] * x - a1[2] * y1;
      const y2 = b2[0] * y1 + t1;
      t1 = b2[1] * y1 - a2[1] * y2 + t2; t2 = b2[2] * y1 - a2[2] * y2;
      p[i + 1] += y2 * y2;
    }
  }
  for (let i = 1; i <= n; i++) p[i] += p[i - 1];
  return p;
}
/** (t, L): loudness of sliding blocks; win 0.4 is momentary, 3.0 short-term. */
export function loudnessCurve(prefix, win = 0.4, hop = 0.1) {
  const n = prefix.length - 1, w = Math.trunc(win * SR), h = Math.trunc(hop * SR);
  if (n < w) return { t: Float64Array.of(n / SR / 2), L: Float64Array.of(-0.691 + 10 * Math.log10(prefix[n] / Math.max(1, n) + 1e-20)) };
  const count = Math.floor((n - w) / h) + 1, t = new Float64Array(count), L = new Float64Array(count);
  for (let k = 0; k < count; k++) { const st = k * h; t[k] = (st + w / 2) / SR; L[k] = -0.691 + 10 * Math.log10((prefix[st + w] - prefix[st]) / w + 1e-20); }
  return { t, L };
}
export function integratedLufs(prefix) {
  const audible = Array.from(loudnessCurve(prefix, 0.4, 0.1).L).filter(level => level > -70);
  if (!audible.length) return -70;
  const rel = energyMean(audible) - 10, gated = audible.filter(level => level > rel);
  return gated.length ? energyMean(gated) : rel + 10;
}
export function loudnessRange(prefix) {
  let S = Array.from(loudnessCurve(prefix, 3.0, 0.1).L).filter(level => level > -70);
  if (S.length < 5) return null;
  const rel = energyMean(S) - 20;
  S = S.filter(level => level > rel);
  return S.length > 4 ? percentile(S, 95) - percentile(S, 10) : null;
}

function besselI0(x) { let sum = 1, term = 1; for (let k = 1; k < 60; k++) { term *= (x / (2 * k)) ** 2; sum += term; if (term < 1e-16 * sum) break; } return sum; }
let oversampler;
/** True peak in dBTP: the maximum of the 4x oversampled signal (scipy's resample_poly filter: 81-tap Kaiser 5.0). */
export function truePeakDb(left, right) {
  if (!oversampler) {
    const h = new Float64Array(81); let sum = 0;
    for (let i = 0; i < 81; i++) { const m = i - 40, sinc = m === 0 ? 1 : Math.sin(Math.PI * 0.25 * m) / (Math.PI * 0.25 * m); h[i] = 0.25 * sinc * besselI0(5 * Math.sqrt(1 - (m / 40) ** 2)) / besselI0(5); sum += h[i]; }
    oversampler = h.map(value => value / sum * 4);
  }
  const h = oversampler; let peak = 0;
  for (const channel of left === right ? [left] : [left, right]) {
    const n = channel.length;
    for (let m = 0; m < n; m++) for (let r = 0; r < 4; r++) {
      let y = 0;
      for (let t = 0, j = r; j <= 80; t++, j += 4) { const q = m + 10 - t; if (q >= 0 && q < n) y += h[j] * channel[q]; }
      if (y > peak) peak = y; else if (-y > peak) peak = -y;
    }
  }
  return dbOf(peak);
}

/** RMS of consecutive frames of `win` samples. */
export function frameRms(m, win) {
  const n = Math.floor(m.length / win), out = new Float64Array(Math.max(n, 1));
  if (!n) { let sum = 0; for (const v of m) sum += v * v; out[0] = Math.sqrt(sum / Math.max(1, m.length) + 1e-20); return out; }
  for (let k = 0; k < n; k++) { let sum = 0; for (let i = k * win; i < (k + 1) * win; i++) sum += m[i] * m[i]; out[k] = Math.sqrt(sum / win + 1e-20); }
  return out;
}

// ------------------------------------------------------------------------------------------------------- spectrum
const BANDS = { sub: [20, 60], low: [60, 250], lowmid: [250, 1000], mid: [1000, 4000], presence: [4000, 8000], air: [8000, 16000], top: [16000, 24000] };
/** Welch power spectrum (Hann, half-overlapping segments, mean removed), one-sided. */
export function welch(m, nperseg) {
  const window = hannPeriodic(nperseg), step = nperseg / 2, bins = nperseg / 2 + 1, P = new Float64Array(bins);
  const re = new Float64Array(nperseg), im = new Float64Array(nperseg);
  let segments = 0;
  for (let start = 0; start + nperseg <= m.length; start += step, segments++) {
    let mean = 0; for (let i = 0; i < nperseg; i++) mean += m[start + i]; mean /= nperseg;
    for (let i = 0; i < nperseg; i++) { re[i] = (m[start + i] - mean) * window[i]; im[i] = 0; }
    fft(re, im);
    for (let k = 0; k < bins; k++) P[k] += (re[k] * re[k] + im[k] * im[k]) * (k === 0 || k === bins - 1 ? 1 : 2);
  }
  for (let k = 0; k < bins; k++) P[k] /= Math.max(1, segments);
  return P;
}
/** Energy share of each band in dB over the whole file. */
export function bandsDb(m) {
  if (m.length < 65536) return null;
  const P = welch(m, 65536), hz = SR / 65536;
  let total = 0; for (let k = 0; k < P.length; k++) { P[k] += 1e-30; total += P[k]; }
  return Object.fromEntries(Object.entries(BANDS).map(([name, [a, b]]) => {
    let sum = 0; for (let k = Math.ceil(a / hz); k * hz < b && k < P.length; k++) sum += P[k];
    return [name, Number((10 * Math.log10(sum / total + 1e-12)).toFixed(1))];
  }));
}
/** Median magnitude-weighted spectral centroid over the frames within 30 dB of the loudest: perceived brightness. */
export function brightnessHz(m) {
  if (m.length < 1024) return null;
  const window = hannPeriodic(1024), frames = Math.ceil((m.length - 1024) / 256) + 1, re = new Float64Array(1024), im = new Float64Array(1024);
  const energy = new Float64Array(frames), centroid = new Float64Array(frames);
  for (let f = 0; f < frames; f++) {
    for (let i = 0; i < 1024; i++) { const at = f * 256 + i; re[i] = at < m.length ? m[at] * window[i] : 0; im[i] = 0; }
    fft(re, im);
    let sum = 0, weighted = 0;
    for (let k = 0; k <= 512; k++) { const a = Math.hypot(re[k], im[k]); sum += a; weighted += k * (SR / 1024) * a; }
    energy[f] = sum; centroid[f] = weighted / (sum + 1e-20);
  }
  let top = 0; for (const e of energy) top = Math.max(top, e);
  const active = Array.from(centroid).filter((_, f) => energy[f] >= top * 10 ** (-30 / 20));
  return active.length ? Math.trunc(percentile(active, 50)) : null;
}

/** The light measurements Earshot's features.measure takes of a stereo file. */
export function measure(left, right, prefix = kPrefix(left, right)) {
  const n = left.length, r = { duration: Number((n / SR).toFixed(3)) };
  r.true_peak_dbtp = Number(truePeakDb(left, right).toFixed(1));
  if (n >= 0.4 * SR) {
    r.lufs = Number(integratedLufs(prefix).toFixed(1));
    if (n >= 3 * SR) { let top = -Infinity; for (const level of loudnessCurve(prefix, 3.0, 0.5).L) top = Math.max(top, level); r.short_term_max_lufs = Number(top.toFixed(1)); }
    const range = n >= 6 * SR ? loudnessRange(prefix) : null;
    if (range !== null) r.lra_lu = Number(range.toFixed(1));
  }
  let mid = 0, side = 0, sumL = 0, sumR = 0;
  for (let i = 0; i < n; i++) { const a = left[i], b = right[i]; mid += ((a + b) / 2) ** 2; side += ((a - b) / 2) ** 2; sumL += a; sumR += b; }
  const sm = Math.sqrt(side / n);
  r.side_to_mid_db = sm > 1e-7 ? Number((dbOf(sm) - dbOf(Math.sqrt(mid / n) + 1e-12)).toFixed(1)) : null;
  const meanL = sumL / n, meanR = sumR / n; let vl = 0, vr = 0, cov = 0;
  for (let i = 0; i < n; i++) { const a = left[i] - meanL, b = right[i] - meanR; vl += a * a; vr += b * b; cov += a * b; }
  if (Math.sqrt(vl / n) > 1e-9 && Math.sqrt(vr / n) > 1e-9) r.correlation = Number((cov / Math.sqrt(vl * vr)).toFixed(3));
  const m = meanChannels(left, right);
  r.bands_db = bandsDb(m);
  r.brightness_hz = brightnessHz(m);
  return r;
}

// --------------------------------------------------------------------------------------------------- onsets, beats
let melBank;
function melFilters() {
  if (melBank) return melBank;
  const fSp = 200 / 3, logstep = Math.log(6.4) / 27;
  const toMel = hz => hz < 1000 ? hz / fSp : 15 + Math.log(hz / 1000) / logstep, toHz = mel => mel < 15 ? mel * fSp : 1000 * Math.exp(logstep * (mel - 15));
  const top = toMel(HR / 2), edges = Array.from({ length: 130 }, (_, i) => toHz(top * i / 129));
  melBank = [];
  for (let i = 0; i < 128; i++) {
    const norm = 2 / (edges[i + 2] - edges[i]), weights = []; let first = -1;
    for (let k = 0; k <= 1024; k++) {
      const hz = k * HR / 2048, w = Math.max(0, Math.min((hz - edges[i]) / (edges[i + 1] - edges[i]), (edges[i + 2] - hz) / (edges[i + 2] - edges[i + 1])));
      if (w > 0) { if (first < 0) first = k; weights.push(w * norm); }
    }
    melBank.push({ first: Math.max(first, 0), weights: Float64Array.from(weights) });
  }
  return melBank;
}
/** librosa's onset_strength at 22.05 kHz, hop 256: mean over 128 mel bands of the rise of the dB spectrum. */
export function onsetEnvelope(y) {
  const bank = melFilters(), frames = 1 + Math.floor(y.length / HOP), window = hannPeriodic(2048);
  const S = new Float32Array(frames * 128), re = new Float64Array(2048), im = new Float64Array(2048), power = new Float64Array(1025);
  let top = -Infinity;
  for (let f = 0; f < frames; f++) {
    const start = f * HOP - 1024;
    for (let i = 0; i < 2048; i++) { const at = start + i; re[i] = at >= 0 && at < y.length ? y[at] * window[i] : 0; im[i] = 0; }
    fft(re, im);
    for (let k = 0; k <= 1024; k++) power[k] = re[k] * re[k] + im[k] * im[k];
    for (let b = 0; b < 128; b++) {
      const { first, weights } = bank[b]; let sum = 0;
      for (let j = 0; j < weights.length; j++) sum += weights[j] * power[first + j];
      const level = 10 * Math.log10(Math.max(1e-10, sum));
      S[f * 128 + b] = level; if (level > top) top = level;
    }
  }
  const floor = top - 80, env = new Float32Array(frames);
  for (let i = 0; i < S.length; i++) if (S[i] < floor) S[i] = floor;
  for (let f = 0; f + 1 < frames && f + 5 < frames; f++) {
    let sum = 0;
    for (let b = 0; b < 128; b++) { const rise = S[(f + 1) * 128 + b] - S[f * 128 + b]; if (rise > 0) sum += rise; }
    env[f + 5] = sum / 128;
  }
  return env;
}
/** librosa's onset_detect on that envelope: peak picking with its default 30 ms / 100 ms windows. Times in seconds. */
export function onsetDetect(env) {
  let low = Infinity, high = -Infinity;
  for (const v of env) { low = Math.min(low, v); high = Math.max(high, v); }
  if (!env.length || high <= 0 && low >= 0) return [];
  const x = Float64Array.from(env, v => (v - low) / (high - low + 2.2250738585072014e-308));
  const n = x.length, preMax = 2, postMax = 1, preAvg = 8, postAvg = 9, wait = 2, delta = 0.07, peaks = [];
  const maxOf = (a, b) => { let m = -Infinity; for (let i = a; i < b; i++) m = Math.max(m, x[i]); return m; };
  const meanOf = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i]; return s / (b - a); };
  let i = 1;
  if (x[0] >= maxOf(0, Math.min(postMax, n)) && x[0] >= meanOf(0, Math.min(postAvg, n)) + delta) { peaks.push(0); i = wait + 1; }
  while (i < n) {
    if (x[i] !== maxOf(Math.max(0, i - preMax), Math.min(i + postMax, n))) { i++; continue; }
    if (!(x[i] >= meanOf(Math.max(0, i - preAvg), Math.min(i + postAvg, n)) + delta)) { i++; continue; }
    peaks.push(i); i += wait + 1;
  }
  return peaks.map(frame => frame * HOP / HR);
}
const roundEven = v => { const r = Math.round(v); return Math.abs(v % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; };
/** librosa's beat_track on the onset envelope: tempo from the mean autocorrelation tempogram, beats by dynamic programming. */
export function beatTrack(env) {
  const n = env.length;
  if (!n || !env.some(v => v !== 0)) return { tempo: 0, beats: [] };
  // tempo: autocorrelation of 8 s windows (hop 1 frame), each normalised by its maximum, averaged; log-normal prior at 120 BPM
  const win = Math.floor(8 * HR / HOP), half = win >> 1, padded = new Float64Array(n + 2 * half), window = hannPeriodic(win);
  for (let i = 0; i < half; i++) { padded[i] = env[0] * i / half; padded[half + n + i] = env[n - 1] * (half - 1 - i) / half; }
  for (let i = 0; i < n; i++) padded[half + i] = env[i];
  const size = 2048, re = new Float64Array(size), im = new Float64Array(size), tg = new Float64Array(win);
  for (let f = 0; f < n; f++) {
    re.fill(0); im.fill(0);
    for (let i = 0; i < win; i++) re[i] = padded[f + i] * window[i];
    fft(re, im);
    for (let k = 0; k < size; k++) { re[k] = re[k] * re[k] + im[k] * im[k]; im[k] = 0; }
    fft(re, im);
    let top = 0; for (let k = 0; k < win; k++) top = Math.max(top, Math.abs(re[k]));
    if (top > 2.2250738585072014e-308) for (let k = 0; k < win; k++) tg[k] += re[k] / top / n; else for (let k = 0; k < win; k++) tg[k] += re[k] / size / n;
  }
  let best = -Infinity, period = 1;
  for (let k = 1; k < win; k++) {
    const bpm = 60 * HR / (HOP * k); if (!(bpm < 320)) continue;
    const value = Math.log1p(1e6 * tg[k]) - 0.5 * (Math.log2(bpm) - Math.log2(120)) ** 2;
    if (value > best) { best = value; period = k; }
  }
  const tempo = 60 * HR / (HOP * period);
  // beats
  const fpb = roundEven((HR / HOP) * 60 / tempo);
  let mean = 0; for (const v of env) mean += v; mean /= n;
  let variance = 0; for (const v of env) variance += (v - mean) ** 2;
  const norm = Math.sqrt(variance / Math.max(1, n - 1)) + 2.2250738585072014e-308, onsets = Float64Array.from(env, v => v / norm);
  const K = 2 * fpb + 1, gauss = Float64Array.from({ length: K }, (_, i) => Math.exp(-0.5 * ((i - fpb) * 32 / fpb) ** 2));
  const local = new Float64Array(n);
  for (let i = 0; i < n; i++) { let sum = 0; for (let k = Math.max(0, i + (K >> 1) - n + 1); k < Math.min(i + (K >> 1), K); k++) sum += gauss[k] * onsets[i + (K >> 1) - k]; local[i] = sum; }
  let localTop = -Infinity; for (const v of local) localTop = Math.max(localTop, v);
  const threshold = 0.01 * localTop, backlink = new Int32Array(n), cum = new Float64Array(n);
  let first = true; backlink[0] = -1; cum[0] = local[0];
  for (let i = 0; i < n; i++) {
    let bestScore = -Infinity, at = -1;
    for (let loc = i - roundEven(fpb / 2); loc > Math.trunc(i - 2 * fpb - 1); loc--) {
      if (loc < 0) break;
      const score = cum[loc] - 100 * (Math.log(i - loc) - Math.log(fpb)) ** 2;
      if (score > bestScore) { bestScore = score; at = loc; }
    }
    cum[i] = at >= 0 ? local[i] + bestScore : local[i];
    if (first && local[i] < threshold) backlink[i] = -1; else { backlink[i] = at; first = false; }
  }
  const isMax = i => i > 0 && cum[i] > cum[i - 1] && (i === n - 1 || cum[i] >= cum[i + 1]);
  const maxima = []; for (let i = 0; i < n; i++) if (isMax(i)) maxima.push(cum[i]);
  const limit = maxima.length ? 0.5 * percentile(maxima, 50) : -Infinity;
  let tail = n - 1; for (let i = n - 1; i >= 0; i--) if (isMax(i) && cum[i] >= limit) { tail = i; break; }
  const beat = new Uint8Array(n); for (let i = tail; i >= 0; i = backlink[i]) beat[i] = 1;
  // trim leading and trailing frames whose local score is weak
  const hann5 = hannSymmetric(5), scores = []; for (let i = 0; i < n; i++) if (beat[i]) scores.push(local[i]);
  let power = 0, count = 0;
  for (let k = 2; k < Math.min(scores.length + 4, n + 2); k++) { let sum = 0; for (let j = 0; j < 5; j++) { const at = k - j; if (at >= 0 && at < scores.length) sum += scores[at] * hann5[j]; } power += sum * sum; count++; }
  const cut = count ? 0.5 * Math.sqrt(power / count) : 0;
  for (let i = 0; i < n && local[i] <= cut; i++) beat[i] = 0;
  for (let i = n - 1; i >= 0 && local[i] <= cut; i--) beat[i] = 0;
  const beats = []; for (let i = 0; i < n; i++) if (beat[i]) beats.push(i * HOP / HR);
  return { tempo, beats };
}

/** Moves onset or hit times to the attack: the steepest rise of the 2 ms level from 60 ms before to 20 ms after. */
export function attackTimes(times, e2, h = E2) {
  return times.map(t => {
    const a = Math.max(1, Math.trunc((t - 0.06) / h)), b = Math.min(e2.length - 1, Math.trunc((t + 0.02) / h) + 1);
    if (b - a < 2) return t;
    let best = -Infinity, at = 0;
    for (let i = a; i <= b; i++) { const rise = e2[i] - e2[i - 1]; if (rise > best) { best = rise; at = i - a; } }
    return Number(((a + at) * h).toFixed(4));
  });
}

// --------------------------------------------------------------------------------------------------------- picture
const FRAME_W = 96, FRAME_H = 54;
/** Mean absolute difference (0..1) between consecutive 96x54 grey frames. */
export function frameDiff(path, fps) {
  const raw = ffmpeg(['-i', path, '-an', '-vf', `scale=${FRAME_W}:${FRAME_H}:flags=area,format=gray`, '-f', 'rawvideo', '-']);
  const size = FRAME_W * FRAME_H, frames = Math.floor(raw.length / size), d = new Float32Array(frames);
  for (let f = 1; f < frames; f++) { let sum = 0; const a = (f - 1) * size, b = f * size; for (let i = 0; i < size; i++) sum += Math.abs(raw[b + i] - raw[a + i]); d[f] = sum / size / 255; }
  return { fps: fps || 30, d };
}
/** Frame indices of cuts and big picture changes: a peak 4x over the median of its second, or a change of 15 %. */
export function diffEvents(d, fps, ratio = 4, floor = 0.012, big = 0.15, gap = 0.12) {
  const n = d.length; if (n < 3) return [];
  const size = Math.round(fps) | 1, half = size >> 1, at = i => d[Math.min(n - 1, Math.max(0, i))], out = [], scratch = new Float32Array(size);
  for (let i = 1; i < n; i++) {
    if (d[i] !== Math.max(at(i - 1), d[i], at(i + 1))) continue;
    for (let k = 0; k < size; k++) scratch[k] = at(i - half + k);
    const median = Float32Array.from(scratch).sort()[half];
    if (!((d[i] > floor && d[i] > ratio * median + 0.004) || d[i] >= big)) continue;
    if (out.length && i - out.at(-1) < gap * fps) { if (d[i] > d[out.at(-1)]) out[out.length - 1] = i; continue; }
    out.push(i);
  }
  return out;
}
