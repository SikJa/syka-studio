// Which sound answers each cut. A port to Node of the matcher of Earshot's timeline (earshot/timeline.py:
// detect_events, level_envs, level_peak, sync; github.com/Leonxlnx/earshot, MIT, Copyright (c) 2026 Leon Lin).
//
// A cut can be answered by a new attack (an onset), by a whoosh or riser that peaks on it (a swell), or only by a
// level peak the onset detector misses; when none of those is near, nothing sounds under it. The critique scores
// the first kind alone, the way the reference films were measured; this tells which cuts really get no sound.
import { SR, fft, hannSymmetric, kPrefix, percentile } from './signal.mjs';

const HOP = 240, BED_FLOOR = 10 ** (-80 / 20);
// scipy.signal.butter(4, 200, 'low') and butter(4, 2000, 'high') at 48 kHz, as second-order sections.
const SOS = {
  low: [[2.8379052251231635e-8, 5.675810450246327e-8, 2.8379052251231635e-8, 1, -1.9521042830479534, 0.9527734497375733], [1, 2, 1, 1, -1.9794851879071822, 0.980163740565381]],
  high: [[0.7094894751253097, -1.4189789502506194, 0.7094894751253097, 1, -1.5590543011416915, 0.6140517819378818], [1, -2, 1, 1, -1.7577536094827262, 0.8197604429273134]],
};

function sosfilt(sections, x) {
  let y = Float64Array.from(x);
  for (const [b0, b1, b2, , a1, a2] of sections) {
    let s1 = 0, s2 = 0;
    for (let i = 0; i < y.length; i++) { const v = y[i], out = b0 * v + s1; s1 = b1 * v - a1 * out + s2; s2 = b2 * v - a2 * out; y[i] = out; }
  }
  return y;
}
/** The signal with a reflected 100 ms lead-in, filtered, the lead-in dropped: the filter starts without a transient. */
function filtered(sections, m) {
  const pad = Math.min(m.length - 1, SR / 10), lead = new Float64Array(pad + m.length);
  for (let i = 0; i < pad; i++) lead[i] = m[pad - i];
  lead.set(m, pad);
  return sosfilt(sections, lead).subarray(pad);
}
const reflect = (i, n) => i < 0 ? -i - 1 : i >= n ? 2 * n - i - 1 : i;
function slidingMedian(v, size) {
  const n = v.length, half = size >> 1, out = new Float64Array(n), window = new Float64Array(size);
  for (let i = 0; i < n; i++) { for (let k = 0; k < size; k++) window[k] = v[Math.min(n - 1, Math.max(0, i - half + k))]; out[i] = Float64Array.from(window).sort()[half]; }
  return out;
}
const isLocalMax = (v, i, size) => { const half = size >> 1; for (let k = Math.max(0, i - half); k <= Math.min(v.length - 1, i + half); k++) if (v[k] > v[i]) return false; return true; };

/** Superflux onset strength at 5 ms frames: the mean rise of the log-mel spectrum over its neighbours in frequency. */
function onsetCurve(m) {
  const nfft = 1024, mels = 96, half = nfft / 2, n = m.length;
  const padded = new Float64Array(n + nfft);
  if (n > nfft) { for (let i = 0; i < half; i++) { padded[i] = m[half - i]; padded[half + n + i] = m[n - 2 - i]; } }
  padded.set(m, half);
  const frames = 1 + Math.floor((padded.length - nfft) / HOP), window = hannSymmetric(nfft);
  const mel = f => 2595 * Math.log10(1 + f / 700), edges = Array.from({ length: mels + 2 }, (_, i) => 700 * (10 ** ((mel(30) + (mel(16000) - mel(30)) * i / (mels + 1)) / 2595) - 1));
  const bank = [];
  for (let b = 0; b < mels; b++) {
    const lo = edges[b], c = edges[b + 1], hi = edges[b + 2], weights = []; let first = -1;
    for (let k = 0; k <= half; k++) { const f = k * SR / nfft, w = Math.max(0, Math.min((f - lo) / (c - lo), (hi - f) / (hi - c))); if (w > 0) { if (first < 0) first = k; weights.push(w); } else if (first >= 0) break; }
    bank.push({ first: Math.max(0, first), weights });
  }
  const L = new Float32Array(frames * mels), re = new Float64Array(nfft), im = new Float64Array(nfft), power = new Float64Array(half + 1);
  let top = -Infinity;
  for (let f = 0; f < frames; f++) {
    for (let i = 0; i < nfft; i++) { re[i] = padded[f * HOP + i] * window[i]; im[i] = 0; }
    fft(re, im);
    for (let k = 0; k <= half; k++) power[k] = re[k] * re[k] + im[k] * im[k];
    for (let b = 0; b < mels; b++) { const { first, weights } = bank[b]; let sum = 0; for (let j = 0; j < weights.length; j++) sum += weights[j] * power[first + j]; const level = 10 * Math.log10(sum + 1e-12); L[f * mels + b] = level; if (level > top) top = level; }
  }
  const floor = top - 80; for (let i = 0; i < L.length; i++) if (L[i] < floor) L[i] = floor;
  const odf = new Float64Array(frames);
  for (let f = 2; f < frames; f++) {
    let sum = 0;
    for (let b = 0; b < mels; b++) { const at = (f - 2) * mels, ref = Math.max(L[at + Math.max(0, b - 1)], L[at + b], L[at + Math.min(mels - 1, b + 1)]), rise = L[f * mels + b] - ref; if (rise > 0) sum += rise; }
    odf[f] = sum / mels;
  }
  return odf;
}

/** 1 ms max-abs envelopes of the full signal, its lows (under 200 Hz) and its highs (over 2 kHz). */
function bandEnvelopes(left, right, m) {
  const w = SR / 1000, n = Math.floor(m.length / w), envelope = y => { const out = new Float64Array(n); for (let i = 0; i < n; i++) { let top = 0; for (let k = i * w; k < (i + 1) * w; k++) top = Math.max(top, Math.abs(y[k])); out[i] = top + 1e-7; } return out; };
  const full = new Float64Array(n);
  for (let i = 0; i < n; i++) { let top = 0; for (let k = i * w; k < (i + 1) * w; k++) top = Math.max(top, Math.abs(left[k]), Math.abs(right[k])); full[i] = top + 1e-7; }
  return { full, low: envelope(filtered(SOS.low, m)), high: envelope(filtered(SOS.high, m)) };
}

function median(values) { return values.length ? percentile(values, 50) : NaN; }
/** A detector frame refined to the attack: the band where the event stands out most, walked back to its start. */
function attack(envs, tc) {
  const ic = Math.round(tc * 1000), res = {};
  for (const [band, e] of Object.entries(envs)) {
    const a = Math.max(0, ic - 15), b = Math.min(e.length, ic + 50);
    if (b - a < 5) continue;
    let ip = a; for (let i = a; i < b; i++) if (e[i] > e[ip]) ip = i;
    const pre = e.subarray(Math.max(0, ic - 160), Math.max(0, ic - 40));
    const bed = Math.max(median(pre.length >= 20 ? pre : e.subarray(0, ic + 250)), BED_FLOOR), threshold = bed + 0.1 * (e[ip] - bed);
    let j = ip; const lo = Math.max(0, ic - 40);
    while (j > lo && e[j - 1] >= threshold) j--;
    res[band] = { ratio: e[ip] / bed, band, j, ip, bed };
  }
  const all = Object.values(res); if (!all.length) return null;
  const best = all.reduce((a, b) => b.ratio > a.ratio || (b.ratio === a.ratio && b.band > a.band) ? b : a);
  return { best, timing: res.full && res.full.ratio >= 4 ? res.full : best };
}
function lengthMs(e, i0, ip, bed) {
  const floor = Math.max(e[ip] * 0.1, bed * 1.41), end = Math.min(e.length, ip + 2000);
  let run = 0, k = end - ip;
  for (let i = ip; i < end; i++) { run = e[i] < floor ? run + 1 : 0; if (run === 30) { k = i - 29 - ip; break; } }
  return Math.min(ip + k - i0, 2000);
}

/** 10 ms RMS in dB (floored at -80) of the full signal and of its highs, smoothed over 90 ms; frame i is i * 10 ms. */
export function levelEnvelopes(m) {
  const n = Math.floor(m.length / 480); if (n < 3) return {};
  const out = {};
  for (const [band, y] of [['full', m], ['high', filtered(SOS.high, m)]]) {
    const r = new Float64Array(n);
    for (let i = 0; i < n; i++) { let sum = 0; for (let k = i * 480; k < (i + 1) * 480; k++) sum += y[k] * y[k]; r[i] = Math.max(20 * Math.log10(Math.sqrt(sum / 480) + 1e-9), -80); }
    out[band] = Float64Array.from(r, (_, i) => { let sum = 0; for (let k = -4; k <= 4; k++) sum += r[reflect(i + k, n)]; return sum / 9; });
  }
  return out;
}
/** A level peak near t that a transient detector misses: a whoosh, a riser or a swell that peaks on a cut. */
export function levelPeak(envs, t, radius = 0.15, minRise = 3, minFall = 2, local = 0.3) {
  let best = null;
  for (const [band, s] of Object.entries(envs)) {
    const c = Math.round(t * 100), a = Math.max(0, c - Math.trunc(radius * 100)), b = Math.min(s.length, c + Math.trunc(radius * 100) + 1);
    if (b - a < 3) continue;
    let i = a; for (let k = a; k < b; k++) if (s[k] > s[i]) i = k;
    const w = Math.trunc(local * 100); let around = -Infinity; for (let k = Math.max(0, i - w); k <= Math.min(s.length - 1, i + w); k++) around = Math.max(around, s[k]);
    if (s[i] < around || i < 5) continue;
    let before = Infinity; for (let k = Math.max(0, i - 60); k < i; k++) before = Math.min(before, s[k]);
    let after = Infinity, count = 0; for (let k = i; k < Math.min(s.length, i + 31); k++) { after = Math.min(after, s[k]); count++; }
    const rise = s[i] - before;
    if (rise < minRise || count < 5 || s[i] - after < minFall) continue;
    if (!best || rise > best.rise_db) best = { t: Number((i / 100).toFixed(3)), band, rise_db: Number(rise.toFixed(1)) };
  }
  return best;
}
/** Build-ups (whooshes, risers, swells) timed at their peak: a rise of 8 dB over 0.25 to 2 s, mostly steady, then a fall. */
function swells(envs, hits) {
  if ((envs.full?.length ?? 0) < 60) return [];
  const out = [];
  for (const [band, s] of Object.entries(envs)) for (let i = 0; i < s.length; i++) {
    if (!(s[i] > -70) || !isLocalMax(s, i, 31)) continue;
    const a = Math.max(0, i - 200); if (i - a < 25) continue;
    let j = a; for (let k = a; k < i - 15; k++) if (s[k] < s[j]) j = k;
    const rise = s[i] - s[j], duration = (i - j) / 100, end = Math.min(s.length, i + 100);
    let low = Infinity; for (let k = i; k < end; k++) low = Math.min(low, s[k]);
    if (rise < 8 || duration < 0.25 || end - i < 10 || s[i] - low < 4) continue;
    let up = 0; for (let k = j; k < i; k++) if (s[k + 1] - s[k] > 0) up++;
    if (up / (i - j) < 0.6) continue;
    const t = i / 100;
    if (hits.some(hit => Math.abs(hit.t - (t - 0.03)) < 0.05) || out.some(other => Math.abs(other.t - t) < 0.15)) continue;
    let fall = -1; for (let k = i; k < end; k++) if (s[k] < s[i] - 10) { fall = k - i; break; }
    out.push({ t, shape: 'swell', band, contrast_db: rise, prominence_db: rise, length_ms: fall >= 0 ? fall * 10 : 1000 });
  }
  return out;
}

/** The sound events of a mix: transient onsets, and loudness swells timed at their peak. Times in seconds. */
export function detectEvents(left, right) {
  const n = left.length, m = new Float64Array(n); for (let i = 0; i < n; i++) m[i] = (left[i] + right[i]) / 2;
  if (n < 0.1 * SR) return { events: [], levels: {} };
  const odf = onsetCurve(m), med = slidingMedian(odf, 401), deviation = slidingMedian(Float64Array.from(odf, (v, i) => Math.abs(v - med[i])), 401);
  const positive = Array.from(odf).filter(v => v > 0), floor = positive.length ? 0.02 * percentile(positive, 99) : 1e-6;
  const z = Float64Array.from(odf, (v, i) => (v - med[i]) / (deviation[i] * 1.4826 + floor + 1e-9));
  const envs = bandEnvelopes(left, right, m), found = [];
  for (let i = 0; i < odf.length; i++) {
    if (!(odf[i] > 0 && z[i] >= 3 && isLocalMax(odf, i, 11))) continue;
    const at = attack(envs, i * HOP / SR);
    if (!at || 20 * Math.log10(at.best.ratio) < 3) continue;
    found.push({ t: at.timing.j / 1000, shape: 'hit', band: at.best.band, contrast_db: Math.min(20 * Math.log10(at.best.ratio), 60), length_ms: lengthMs(envs[at.timing.band], at.timing.j, at.timing.ip, at.timing.bed) });
  }
  found.sort((a, b) => a.t - b.t);
  const merged = [];
  for (const event of found) { const last = merged.at(-1); if (last && event.t - last.t < 0.03) { if (event.contrast_db > last.contrast_db) merged[merged.length - 1] = event; } else merged.push(event); }
  const full = envs.full; let lead = 0; for (let i = 0; i < Math.min(50, full.length); i++) lead = Math.max(lead, full[i]);
  if (full.length > 5 && lead >= 1e-3 && !merged.some(event => event.t < 0.05)) {
    let ip = 0; for (let i = 0; i < Math.min(50, full.length); i++) if (full[i] > full[ip]) ip = i;
    let j = 0; while (j < ip && full[j] < 0.1 * full[ip]) j++;
    merged.unshift({ t: j / 1000, shape: 'hit', band: 'full', contrast_db: 60, length_ms: lengthMs(full, j, ip, BED_FLOOR), starts_file: true });
  }
  // prominence: the K-weighted 10 ms level just after the attack over the bed just before it
  const prefix = kPrefix(left, right), steps = Math.ceil(Math.max(1, n - 480) / 48), kw = new Float64Array(steps);
  for (let i = 0; i < steps; i++) { const st = i * 48; kw[i] = 10 * Math.log10((prefix[Math.min(st + 480, n)] - prefix[st]) / 480 + 1e-12); }
  for (const event of merged) {
    const j = Math.round(event.t * 1000), pre = kw.subarray(Math.max(0, j - 300), Math.max(0, j - 20));
    const bed = event.starts_file ? -80 : Math.max(pre.length >= 20 ? median(pre) : percentile(kw.subarray(0, j + 2000), 10), -80);
    let top = -Infinity; for (let k = j; k < Math.min(kw.length, j + 80); k++) top = Math.max(top, kw[k]);
    event.prominence_db = j < kw.length ? Math.max(0, top - bed) : 0;
  }
  const levels = levelEnvelopes(m), events = [...merged, ...swells(levels, merged)].sort((a, b) => a.t - b.t);
  for (const event of events) { event.t = Number(event.t.toFixed(3)); event.prominence_db = Number(event.prominence_db.toFixed(1)); }
  return { events, levels };
}

const nearest = (t, events, radius) => events.reduce((best, event) => Math.abs(event.t - t) <= radius && (!best || Math.abs(event.t - t) < Math.abs(best.t - t)) ? event : best, null);
/**
 * For each cut, the sound that answers it: an onset within one frame (OK), a strong one or any within 100 ms (near),
 * a build-up peaking within 300 ms (swell), a level peak within 150 ms (peak), a strong onset within 250 ms (off),
 * or nothing (no sound).
 */
export function sync(cuts, events, levels, frameSeconds) {
  const prominences = events.map(event => event.prominence_db), limit = events.length ? Math.min(6, percentile(prominences, 40)) : 0;
  const strong = events.filter(event => event.prominence_db >= limit), builds = events.filter(event => event.shape === 'swell'), tol = frameSeconds || 0.04;
  return cuts.map(t => {
    let event = null, status = 'no sound';
    for (const [list, radius, name] of [[events, tol, 'OK'], [strong, 0.1, 'near'], [events, 0.1, 'near'], [builds, 0.3, 'swell']]) { event = nearest(t, list, radius); if (event) { status = name; break; } }
    if (!event) { const peak = levels && Object.keys(levels).length ? levelPeak(levels, t) : null; if (peak) { event = { t: peak.t }; status = 'peak'; } }
    if (!event) { event = nearest(t, strong, 0.25); if (event) status = 'off'; }
    return { t: Number(t.toFixed(3)), status, offset_ms: event ? Number(((event.t - t) * 1000).toFixed(1)) : null };
  });
}
