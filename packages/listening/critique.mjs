// Syka's own sound critique: the scorecard of a film's sound against seven professional launch films, with the
// fixes to make first. A port to Node of Earshot's `critique` (github.com/Leonxlnx/earshot, MIT, Copyright (c) 2026
// Leon Lin): earshot/profile.py (what is measured) and earshot/critique.py (how it is judged and what it says).
// launch_profile.json is Earshot's reference data, unchanged. The texts of the fixes are Earshot's.
//
// The fix for "sound on cuts" names the cuts that get no sound at all by the matcher of Earshot's timeline
// (matcher.mjs), as the original does. Not ported: scoring one of the seven reference films against the other six.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASTForAudioClassification, AutoFeatureExtractor } from '@huggingface/transformers';
import './match.mjs';
import { detectEvents, sync } from './matcher.mjs'; // sets where the models are read from, and that nothing is downloaded while listening
import { E2, HOP, HR, SR, attackTimes, beatTrack, decodeMono, decodeStereo, diffEvents, energyMean, frameDiff, frameRms, kPrefix, loudnessCurve, meanChannels, measure, onsetDetect, onsetEnvelope, percentile, probe, resample } from './signal.mjs';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const PROFILE = JSON.parse(readFileSync(here('./data/launch_profile.json'), 'utf8'));
const REALNESS = JSON.parse(readFileSync(here('./data/realness_model.json'), 'utf8'));
// The tagger keeps 8-bit weights: its 'music' and 'speech' shares came out identical to the original's on five films.
export const AST_MODEL = 'Xenova/ast-finetuned-audioset-10-10-0.4593', AST_DTYPE = process.env.SYKA_LISTEN_AST_DTYPE || 'q8';
const AST_WIN = 5, MUSIC_P = 0.3, MIN_S = 3, SHORT_S = 10, MONO_DB = -40;
const SHAPE = ['lra', 'crest_lu', 'intro_lu', 'end_lu', 'final_lu'];
const SHIFTS = [0.23, 0.31, 0.43, 0.57, 0.71, 0.87, 1.13, 1.37, -0.29, -0.41, -0.53, -0.67, -0.79, -0.97, -1.19, -1.43];

// key: [group, label, unit, decimals]
export const METRICS = {
  lufs_i: ['loudness', 'integrated loudness', 'LUFS', 1], true_peak: ['loudness', 'true peak', 'dBTP', 1],
  lra: ['loudness', 'loudness range', 'LU', 1], crest_lu: ['loudness', 'loudest 3 s above integrated', 'LU', 1],
  intro_lu: ['arc', 'opening level (first 10%)', 'LU', 1], end_lu: ['arc', 'closing level (last 10%)', 'LU', 1],
  peak_pos: ['arc', 'position of the loudest 3 s', '0-1', 2], first_sound_s: ['arc', 'time to first sound', 's', 2],
  max_gap_s: ['arc', 'longest silent gap inside', 's', 2], end_silence_s: ['ending', 'dead air at the end', 's', 2],
  fade_s: ['ending', 'final fade / ring-out length', 's', 2], final_lu: ['ending', 'final moment vs integrated', 'LU', 1],
  tail_s: ['ending', 'final hit ring-out', 's', 2], music_frac: ['music', 'music presence', 'share', 2],
  speech_frac: ['music', 'voice / speech presence', 'share', 2], tempo: ['music', 'tempo', 'BPM', 0],
  onset_rate: ['density', 'onset density', '/s', 2], hit_rate: ['density', 'salient hit density', '/s', 2],
  stopdowns_min: ['density', 'stop-downs', '/min', 1], cut_rate: ['sync', 'visual events (cuts, big changes)', '/s', 2],
  cuts_with_sound: ['sync', 'onset on visual events +-100ms', 'share', 2],
  cut_hit_frac: ['sync', 'visual events with a salient hit +-100 ms', 'share', 2],
  cut_frame_sync: ['sync', 'visual events with an onset +-1 frame', 'share', 2],
  cuts_on_beat: ['sync', 'visual events on the beat grid +-70 ms', 'share', 2],
  band_sub: ['spectrum', 'sub 20-60 Hz share', 'dB', 1], band_low: ['spectrum', 'low 60-250 Hz share', 'dB', 1],
  band_lowmid: ['spectrum', 'low-mid 250-1k share', 'dB', 1], band_mid: ['spectrum', 'mid 1-4 kHz share', 'dB', 1],
  band_presence: ['spectrum', 'presence 4-8 kHz share', 'dB', 1], band_air: ['spectrum', 'air 8-16 kHz share', 'dB', 1],
  brightness_hz: ['spectrum', 'brightness (median spectral centroid)', 'Hz', 0],
  side_to_mid_db: ['stereo', 'stereo width (side vs mid)', 'dB', 1], correlation: ['stereo', 'L/R correlation', 'r', 2],
};
const WEIGHT = { 3: 'critical', 2: 'major', 1: 'minor', 0: 'info' }, W = { critical: 3, major: 2, minor: 1, info: 0 };
// key: [weight, tolerance, sides checked, practice window or null, why it matters]
const SPEC = {
  lufs_i: [3, 1.0, 'both', [-16.0, -9.0], 'how loud the film plays next to other launch videos: X, LinkedIn and site autoplay do not normalise, YouTube turns masters above -14 LUFS down'],
  true_peak: [2, 0.5, 'upper', [null, -1.0], 'a master above -1 dBTP clips once encoded to AAC / MP3 (a decoded lossy file above 0 dBTP already clips on playback): crackle on the biggest hits'],
  p_real: [3, 0.0, 'lower', null, 'the reference launch films use real recordings and produced music; next to them, code-synthesized sound reads as cheap and generic'],
  music_frac: [3, 0.05, 'lower', null, 'the references are music-led: one continuous track carries the energy and hides edit seams'],
  cuts_with_sound: [2, 0.05, 'lower', null, 'a cut or big visual change with no sound under it feels dead; viewers expect sound on motion'],
  lra: [2, 1.0, 'both', null, 'how much the loudness swings: launch films keep the body consistently strong'],
  crest_lu: [2, 0.5, 'both', null, 'how far the loudest 3 s stick out above the average level'],
  first_sound_s: [2, 0.1, 'upper', null, 'silence at the start loses autoplay viewers: the references sound at once'],
  end_silence_s: [2, 0.25, 'upper', null, 'dead air after the sound stops makes the ending feel unfinished'],
  max_gap_s: [2, 0.25, 'upper', null, 'a silent hole mid-film reads as a mistake unless it is a deliberate stop-down'],
  final_lu: [2, 1.5, 'both', null, 'the logo / end-card moment should land at body level or above, not fade away'],
  onset_rate: [2, 0.3, 'both', null, 'rhythmic activity: too sparse feels empty, too dense feels cluttered'],
  hit_rate: [2, 0.2, 'both', null, 'punch: salient hits mark the key moments; without them nothing lands'],
  intro_lu: [1, 1.5, 'both', null, 'how the film opens: the references open close to body level (one builds up)'],
  end_lu: [1, 1.5, 'both', null, 'how the last 10 % sit against the body'],
  fade_s: [1, 0.5, 'both', null, 'launch films end on a sting or a hard out; long fade-outs lose the button'],
  band_sub: [1, 1.5, 'both', null, 'sub (20-60 Hz) weight under hits and music'],
  band_low: [1, 1.5, 'both', null, 'low end body (60-250 Hz)'],
  band_lowmid: [1, 1.5, 'both', null, 'low-mids (250 Hz-1 kHz): too much = muddy, too little = hollow'],
  band_mid: [1, 1.5, 'both', null, 'mids (1-4 kHz): where clicks and voice cut through phone speakers'],
  band_presence: [1, 1.5, 'both', null, 'presence (4-8 kHz): bite of transients, clicks and typing'],
  band_air: [1, 1.5, 'both', null, 'air (8-16 kHz): openness; missing air sounds muffled or low-bitrate'],
  side_to_mid_db: [1, 1.0, 'both', null, 'stereo width: near-mono sounds small, too wide collapses on phones'],
  speech_frac: [0, 0, 'both', null, 'voice share (4 of 7 references have a voice-over, 3 are music-only)'],
  tempo: [0, 0, 'both', null, 'music tempo'], peak_pos: [0, 0, 'both', null, 'where the loudest moment sits'],
  tail_s: [0, 0, 'both', null, 'how long the final hit rings out'],
  stopdowns_min: [0, 0, 'both', null, 'short drop-outs before hits (4 of 7 references use them)'],
  cut_rate: [0, 0, 'both', null, 'edit pace (visual events per second)'],
  cut_hit_frac: [0, 0, 'both', null, 'visual events with a salient hit (references: near chance)'],
  cut_frame_sync: [0, 0, 'both', null, 'visual events with an onset within one frame (references: near chance)'],
  cuts_on_beat: [0, 0, 'both', null, 'visual events on the beat grid (references: near chance)'],
  brightness_hz: [0, 0, 'both', null, 'perceived brightness of the mix'], correlation: [0, 0, 'both', null, 'L/R correlation (1 = mono)'],
};
const BAND_FIX = {
  band_sub: ['thin bottom: add a sub layer (sub drop or kick) under reveals, or pick music with real low end', 'too much 20-60 Hz rumble eats headroom and distorts small speakers: high-pass SFX and ambience at 30-40 Hz and cut the sub of the music by 2-4 dB'],
  band_low: ['weak low end: the music has no body; choose a fuller track or add a low layer (bass, low hits)', 'boomy: cut 100-200 Hz on the music and on heavy SFX by 2-3 dB'],
  band_lowmid: ['hollow: the 250 Hz-1 kHz body is scooped; lift it on the music or use fuller recordings', 'muddy / boxy: cut 300-500 Hz on the music bed and on roomy SFX by 2-3 dB'],
  band_mid: ['recessed mids: clicks and voice will not cut through phone speakers; lift 1-3 kHz on SFX / VO', 'honky or harsh mids: cut 1-3 kHz on the loudest layer by 2 dB'],
  band_presence: ['dull: transients, clicks and typing lack bite; brighten SFX or use brighter recordings', 'harsh / sibilant: cut 5-7 kHz or de-ess the brightest layer'],
  band_air: ['no air: it sounds muffled or low-bitrate; use full-band recordings (44.1 / 48 kHz, no low-pass)', 'hissy / fizzy: low-pass or de-noise the noisiest layer'],
};

const fmtT = t => { if (t === null || t === undefined) return '-'; const m = Math.floor(t / 60); return `${m}:${(t - 60 * m).toFixed(2).padStart(5, '0')}`; };
export function fmtValue(key, value) {
  if (value === null || value === undefined) return 'n.a.';
  const [, , unit, decimals] = METRICS[key];
  if (unit === 'share') return `${(100 * value).toFixed(0)}%`;
  return unit === '0-1' || unit === 'r' ? value.toFixed(decimals) : `${value.toFixed(decimals)} ${unit}`;
}
const signed = (value, decimals = 1) => `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}`;
const rounded = (value, decimals) => value === null || value === undefined || !Number.isFinite(value) ? null : Number(value.toFixed(decimals));
const times = (list, k = 8) => list.slice(0, k).map(fmtT).join(', ') + (list.length > k ? ` (+${list.length - k} more)` : '');

// ------------------------------------------------------------------------------------------------- what is measured
/** The audio pass: light measurements, onset envelope, onsets, beats and the loudness curves. */
export function audioPass(path, info = probe(path)) {
  const { left, right } = decodeStereo(path, info.channels), prefix = kPrefix(left, right);
  const meas = measure(left, right, prefix), mono = meanChannels(left, right);
  const env = onsetEnvelope(resample(mono, SR, HR));
  const e2 = Float32Array.from(frameRms(mono, Math.trunc(E2 * SR)), v => 20 * Math.log10(v + 1e-9));
  const fast = loudnessCurve(prefix, 0.1, 0.02), momentary = loudnessCurve(prefix, 0.4, 0.1), short = loudnessCurve(prefix, 3.0, 0.1);
  const { tempo, beats } = beatTrack(env);
  return { meas, env, e2, onsets: attackTimes(onsetDetect(env), e2), beats, tempo, tf: fast.t, Lf: fast.L, tm: momentary.t, Lm: momentary.L, ts: short.t, Ls: short.L };
}

/** Salient hits: the 100 ms loudness jumps 6 dB within 80 ms and lands within 8 LU of the integrated level. */
function salientHits(tf, Lf, lufs, env, e2, jump = 6, rel = -8) {
  const n = Lf.length; if (n < 20) return [];
  const h = tf[1] - tf[0], a = Math.round(0.2 / h), b = Math.round(0.08 / h), idx = [];
  for (let i = 0; i < n; i++) {
    let pre = Infinity, post = -Infinity;
    for (let k = i - a; k < i; k++) pre = Math.min(pre, Lf[Math.max(0, k)]);
    for (let k = i; k < i + b; k++) post = Math.max(post, Lf[Math.min(n - 1, k)]);
    if (post - pre >= jump && post >= lufs + rel) idx.push(i);
  }
  const runs = []; for (const i of idx) { if (runs.length && i - runs.at(-1).at(-1) <= 2) runs.at(-1).push(i); else runs.push([i]); }
  const out = [];
  for (const run of runs) {
    const from = tf[run[0]] - 0.05, to = tf[run.at(-1)] + 0.1; let best = -Infinity, t = null;
    for (let f = Math.max(0, Math.ceil(from * HR / HOP)); f < env.length && f * HOP / HR <= to; f++) if (env[f] > best) { best = env[f]; t = f * HOP / HR; }
    if (t === null) t = tf[run[0]] + 0.03;
    if (!out.length || t - out.at(-1) > 0.1) out.push(t);
  }
  return attackTimes(out, e2);
}

/** Stop-downs: [start, length, depth] of short dips 10 dB below the median of the preceding 2 s that snap back. */
function stopdowns(tf, Lf, drop = 10, back = 3, minS = 0.15, maxS = 1.5) {
  const n = Lf.length; if (n < 3) return [];
  const h = tf[1] - tf[0], w = Math.round(2 / h); if (n <= w) return [];
  const out = [], reach = Math.round(0.3 / h);
  for (let i = w; i < n;) {
    const r = percentile(Lf.subarray(i - w, i), 50);
    if (Lf[i] < r - drop) {
      let j = i; while (j < n && Lf[j] < r - drop) j++;
      const length = (j - i) * h;
      if (length >= minS && length <= maxS && j < n) {
        let peak = -Infinity, low = Infinity;
        for (let k = j; k <= Math.min(n - 1, j + reach); k++) peak = Math.max(peak, Lf[k]);
        for (let k = i; k < j; k++) low = Math.min(low, Lf[k]);
        if (peak >= r - back) out.push([Number((tf[i] - 0.05).toFixed(3)), Number(length.toFixed(3)), Number((r - low).toFixed(1))]);
      }
      i = j + Math.round(0.5 / h);
    } else i++;
  }
  return out;
}

function nearFrac(events, targets, tol) {
  if (!events.length) return null;
  if (!targets.length) return 0;
  return events.filter(t => targets.some(target => Math.abs(target - t) <= tol)).length / events.length;
}
const chanceFrac = (events, targets, tol, duration) => !events.length || duration <= 0 ? null : SHIFTS.reduce((sum, shift) => sum + nearFrac(events.map(t => (((t + shift) % duration) + duration) % duration), targets, tol), 0) / SHIFTS.length;
const missing = (events, targets, tol = 0.1) => events.filter(t => !targets.some(target => Math.abs(target - t) <= tol));

/** Refines the start or end of sound found with a 100 ms block: the first or last 2 ms frame within 20 dB of the loudest nearby. */
function edge(e2, t, first, h = E2) {
  const a = Math.max(0, Math.trunc((t - 0.05) / h)), b = Math.min(e2.length, Math.trunc((t + 0.05) / h) + 1);
  if (b <= a) return Math.max(0, t);
  let ref = -Infinity;
  if (first) for (let i = a; i < Math.min(e2.length, a + Math.trunc(0.15 / h)); i++) ref = Math.max(ref, e2[i]);
  else for (let i = Math.max(0, b - Math.trunc(0.15 / h)); i < b; i++) ref = Math.max(ref, e2[i]);
  let firstOk = -1, lastOk = -1;
  for (let i = a; i < b; i++) if (e2[i] >= ref - 20) { if (firstOk < 0) firstOk = i; lastOk = i; }
  if (firstOk < 0) return Math.max(0, t);
  return Number(((first ? firstOk : lastOk + 1) * h).toFixed(3));
}

let tagger;
export const loadTagger = () => tagger ??= Promise.all([AutoFeatureExtractor.from_pretrained(AST_MODEL), ASTForAudioClassification.from_pretrained(AST_MODEL, { dtype: AST_DTYPE })]);
/** AudioSet probabilities of 'Music' and 'Speech' per 5 s window (the AST tagger, at 16 kHz). */
async function musicWindows(path) {
  const [extractor, model] = await loadTagger(), labels = model.config.id2label;
  const index = name => Number(Object.keys(labels).find(id => labels[id] === name));
  const music = index('Music'), speech = index('Speech');
  const x = decodeMono(path), w = AST_WIN * SR, out = [];
  const y = resample(x, SR, 16000);
  for (let s = 0; s < x.length; s += w) {
    if (!(x.length - s >= SR || s === 0)) continue;
    let segment = y.subarray(Math.round(s / 3), Math.round(Math.min(x.length, s + w) / 3));
    if (segment.length < 1600) { const padded = new Float32Array(1600); padded.set(segment); segment = padded; }
    const { logits } = await model(await extractor(segment));
    const p = id => 1 / (1 + Math.exp(-logits.data[id]));
    out.push([Number((s / SR).toFixed(2)), Number(p(music).toFixed(2)), Number(p(speech).toFixed(2)), p(music), p(speech)]);
  }
  return out;
}

/** Earshot's film_metrics: the launch metrics and the event lists of one soundtrack or film. */
export async function filmMetrics(path, { video, useAst = true } = {}) {
  const started = Date.now(), info = probe(path), a = audioPass(path, info), m = a.meas, timing = { audio: Number(((Date.now() - started) / 1000).toFixed(1)) };
  const dur = m.duration, I = m.lufs ?? -70, { tf, Lf, tm, Lm, ts, Ls, onsets, beats } = a;
  const hits = salientHits(tf, Lf, I, a.env, a.e2), sd = stopdowns(tf, Lf);
  const v = Object.fromEntries(Object.keys(METRICS).map(key => [key, null]));
  const mono = m.side_to_mid_db === null && I > -69.5;
  Object.assign(v, { lufs_i: m.lufs ?? null, true_peak: m.true_peak_dbtp, lra: m.lra_lu ?? null, correlation: m.correlation ?? null, side_to_mid_db: mono ? MONO_DB : m.side_to_mid_db, brightness_hz: m.brightness_hz });
  for (const band of ['sub', 'low', 'lowmid', 'mid', 'presence', 'air']) v[`band_${band}`] = m.bands_db?.[band] ?? null;
  if (m.short_term_max_lufs !== undefined && m.lufs !== undefined) v.crest_lu = m.short_term_max_lufs - m.lufs;
  const where = (t, L, test) => Array.from(L).filter((_, i) => test(t[i], i));
  if (Lm.length > 2) {
    v.intro_lu = energyMean(where(tm, Lm, t => t <= Math.max(0.1 * dur, 0.5))) - I;
    v.end_lu = energyMean(where(tm, Lm, t => t >= dur - Math.max(0.1 * dur, 0.5))) - I;
  }
  if (Ls.length > 1 && dur >= 6) { let top = 0; for (let i = 1; i < Ls.length; i++) if (Ls[i] > Ls[top]) top = i; v.peak_pos = ts[top] / dur; }
  let arc = null;
  if (Lm.length > 2) { const w = Math.max(1.5, 0.05 * dur); arc = Array.from({ length: 11 }, (_, k) => { const levels = where(tm, Lm, t => Math.abs(t - k / 10 * dur) <= w); return levels.length ? Number((energyMean(levels) - I).toFixed(1)) : null; }); }
  let firstLoud = -1, lastAudible = -1;
  for (let i = 0; i < Lf.length; i++) { if (firstLoud < 0 && Lf[i] > I - 20) firstLoud = i; if (Lf[i] > I - 30) lastAudible = i; }
  let tEnd = dur;
  if (firstLoud >= 0) v.first_sound_s = edge(a.e2, tf[firstLoud], true);
  if (lastAudible >= 0) {
    tEnd = Math.min(dur, edge(a.e2, tf[lastAudible], false));
    v.end_silence_s = Math.max(0, dur - tEnd);
    let lastFull = -1; for (let i = 0; i < Lm.length; i++) if (Lm[i] >= I - 6 && tm[i] <= tEnd) lastFull = i;
    if (lastFull >= 0) v.fade_s = Math.max(0, tEnd - tm[lastFull] - 0.2);
    let inside = 0, best = 0, current = 0;
    for (let i = 0; i < Lf.length; i++) if (tf[i] >= (v.first_sound_s || 0) && tf[i] <= tEnd) { inside++; current = Lf[i] < I - 30 ? current + 1 : 0; best = Math.max(best, current); }
    v.max_gap_s = inside > 1 ? best * (tf[1] - tf[0]) : 0;
    let final = -Infinity; for (let i = 0; i < Lm.length; i++) if (tm[i] >= tEnd - 3 && tm[i] <= tEnd) final = Math.max(final, Lm[i]);
    if (final > -Infinity) v.final_lu = final - I;
    // the final hit: the strongest onset of the last 4 s of sound, when its strength is in the film's top quarter
    if (onsets.length) {
      const strength = onsets.map(t => a.env[Math.min(a.env.length - 1, Math.max(0, Math.round(t * HR / HOP)))]);
      let pick = -1; onsets.forEach((t, i) => { if (t >= tEnd - 4 && t < tEnd && (pick < 0 || strength[i] > strength[pick])) pick = i; });
      v.tail_s = pick >= 0 && strength[pick] >= percentile(strength, 75) ? tEnd - onsets[pick] : null;
    }
  }
  v.onset_rate = dur > 0 ? onsets.length / dur : null;
  v.hit_rate = dur > 0 ? hits.length / dur : null;
  v.stopdowns_min = dur >= 6 ? sd.length / dur * 60 : null;
  v.tempo = beats.length > 4 ? a.tempo : null;
  if (dur < SHORT_S) for (const key of SHAPE) v[key] = null;
  let music = null;
  if (useAst) {
    const t1 = Date.now(), windows = await musicWindows(path);
    timing.audioset = Number(((Date.now() - t1) / 1000).toFixed(1));
    music = windows.map(([t, mu, sp]) => [t, mu, sp]);
    v.music_frac = windows.filter(row => row[3] >= MUSIC_P).length / windows.length;
    v.speech_frac = windows.filter(row => row[4] >= 0.5).length / windows.length;
  }
  const picture = video || (info.has_video ? path : null), chance = {};
  let visual = [], strength = [], fps = null;
  if (picture) {
    const t1 = Date.now(), diff = frameDiff(picture, (picture === path ? info : probe(picture)).video?.fps);
    timing.picture = Number(((Date.now() - t1) / 1000).toFixed(1));
    fps = diff.fps;
    const events = diffEvents(diff.d, fps).filter(i => i / fps < dur);
    visual = events.map(i => Number((i / fps).toFixed(3))); strength = events.map(i => Number(diff.d[i].toFixed(3)));
    v.cut_rate = visual.length / dur;
    if (visual.length >= 3) for (const [key, targets, tol] of [['cuts_with_sound', onsets, 0.1], ['cut_hit_frac', hits, 0.1], ['cut_frame_sync', onsets, 1 / fps + 0.006], ['cuts_on_beat', beats, 0.07]]) {
      v[key] = nearFrac(visual, targets, tol); chance[key] = rounded(chanceFrac(visual, targets, tol, dur), 2);
    }
  }
  const metrics = Object.fromEntries(Object.entries(v).map(([key, value]) => [key, rounded(value, METRICS[key][3])]));
  for (const key of ['tempo', 'brightness_hz']) if (metrics[key] !== null) metrics[key] = Math.trunc(metrics[key]);
  return { path, video: picture, duration: Number(dur.toFixed(3)), fps, codec: info.codec, lossy: Boolean(info.lossy), mono, short: dur < SHORT_S, metrics, chance, arc,
    events: { hits: hits.map(t => Number(t.toFixed(3))), visual, visual_strength: strength, stopdowns: sd, beats: beats.map(t => Number(t.toFixed(3))), music_windows: music, onsets_n: onsets.length },
    seconds: Number(((Date.now() - started) / 1000).toFixed(1)), timing, pass: a };
}

// -------------------------------------------------------------------------------------------------- how it is judged
function windowOf(key, stats, lossy) {
  const [, tol, sides, practice] = SPEC[key];
  if (key === 'p_real') return [REALNESS.file_thresholds.hi, null, 'realness model'];
  if (key === 'true_peak' && lossy) return [null, 0.0, 'decoded lossy'];
  if (practice) return [practice[0], practice[1], 'web'];
  if (!stats?.n) return [null, null, 'no reference data'];
  let lo = stats.min - tol; const hi = stats.max + tol, unit = METRICS[key][2];
  if (lo <= 0 && ['s', '/s', '/min', 'share'].includes(unit)) lo = unit === '/s' && stats.min > 0 ? Number((stats.min / 2).toFixed(3)) : null;
  return [sides === 'both' || sides === 'lower' ? lo : null, sides === 'both' || sides === 'upper' ? hi : null, 'references'];
}
const statusOf = (v, lo, hi) => v === null || v === undefined ? 'n.a.' : lo !== null && v < lo ? 'low' : hi !== null && v > hi ? 'high' : 'ok';

/** Status of every metric against the profile, the weighted score and the verdict. */
export function scorecard(values, profile = PROFILE, chance = {}, lossy = false) {
  const rows = [];
  for (const [key, [weight, tol, , , why]] of Object.entries(SPEC)) {
    const stats = profile.metrics[key] ?? {}, [lo, hi, basis] = windowOf(key, stats, lossy), v = values[key] ?? null;
    const status = basis === 'no reference data' ? 'n.a.' : weight ? statusOf(v, lo, hi) : v === null ? 'n.a.' : 'info';
    let w = weight;
    if (key === 'p_real' && status === 'low') w = v < 0.5 ? 3 : 1;
    else if (w === 3 && (status === 'low' || status === 'high') && Math.abs(v - (status === 'low' ? lo : hi)) <= 2 * tol) w = 2;
    const real = key === 'p_real';
    const row = { metric: key, label: real ? 'realness (p_real)' : METRICS[key][1], group: real ? 'realness' : METRICS[key][0], value: v, unit: real ? 'p' : METRICS[key][2], range: [lo, hi], basis, median: stats.median ?? null, typical: stats.n ? [stats.p10 ?? null, stats.p90 ?? null] : null, status, weight: WEIGHT[w], why };
    if (key in chance) row.chance = chance[key];
    rows.push(row);
  }
  const scored = rows.filter(row => row.weight !== 'info' && row.status !== 'n.a.');
  const total = scored.reduce((sum, row) => sum + W[row.weight], 0);
  const score = total ? scored.filter(row => row.status === 'ok').reduce((sum, row) => sum + W[row.weight], 0) / total : null;
  const critical = scored.filter(row => row.weight === 'critical' && row.status !== 'ok').length, major = scored.filter(row => row.weight === 'major' && row.status !== 'ok').length;
  const verdict = score === null ? 'n.a.' : score >= 0.9 && !critical ? 'launch-grade' : score >= 0.75 && !critical ? 'close' : score >= 0.5 ? 'needs work' : 'not launch-grade';
  return { verdict, score: score === null ? null : Number(score.toFixed(3)), in_range: scored.filter(row => row.status === 'ok').length, scored: scored.length, critical_issues: critical, major_issues: major, metrics: rows };
}

const pText = (v, t) => { const s = v.toFixed(2); return [t.lo, t.hi].some(x => Number(s) === x && Math.abs(v - x) > 1e-9) ? v.toFixed(3) : s; };
const realnessWindows = f => { const segments = (f.realness?.windows ? f.realness.segments : []).filter(q => q.p_real !== null); return { segments, flagged: segments.filter(q => q.p_real <= REALNESS.thresholds.lo).sort((a, b) => a.p_real - b.p_real), t: REALNESS.thresholds }; };
const quietRealnessMiss = (f, v) => v !== null && v >= 0.5 && !realnessWindows(f).segments.some(q => q.p_real < 0.5);
const merged = spans => { const out = []; for (const [a, b] of spans) { if (out.length && a <= out.at(-1)[1] + 1e-6) out.at(-1)[1] = b; else out.push([a, b]); } return out; };

/** The concrete fixes for one metric out of range. */
function actionsFor(key, status, v, f, a, refs) {
  const ev = f.events, dur = f.duration, m = f.metrics;
  const rng = refs.n ? `refs ${fmtValue(key, refs.min)} .. ${fmtValue(key, refs.max)}` : '';
  if (key === 'lufs_i') return status === 'low'
    ? [`raise the master by ${signed(-14 - v)} dB to about -14 LUFS integrated (web) with a true-peak limiter (ceiling -1 dBTP); if the limiter works harder than ~3 dB, compress the music bus first (${rng})`]
    : [`turn the master down by ${(v + 12).toFixed(1)} dB to about -12 LUFS: above -9 LUFS normalising platforms turn it down anyway and the limiter flattens every hit (${rng})`];
  if (key === 'true_peak') return [`true peak ${signed(v)} dBTP${f.lossy ? ' (this decoded lossy file already clips on playback)' : ''}: end the master chain with a true-peak limiter, ceiling -1.0 dBTP, then re-encode`];
  if (key === 'p_real') {
    const t = f.realness?.windows ? REALNESS.file_thresholds : REALNESS.thresholds, { segments, flagged, t: tw } = realnessWindows(f);
    if (quietRealnessMiss(f, v)) return [];
    const head = v <= t.lo ? `realness: likely code-synthesized (p_real ${pText(v, t)}, at or below the model's ${t.lo.toFixed(2)} threshold)`
      : v < 0.5 ? `realness leans code-synthesized: p_real ${pText(v, t)} (below 0.5 the model rates synthesized as more likely; realness calls ${t.lo.toFixed(2)}-${t.hi.toFixed(2)} 'uncertain')`
        : `realness is uncertain (p_real ${pText(v, t)}; real or pro-produced sound scores >= ${t.hi.toFixed(2)})`;
    let pick = [];
    for (const q of flagged.length ? flagged : [...segments].sort((x, y) => x.p_real - y.p_real)) if (pick.every(x => Math.abs(q.start - x.start) >= 2)) pick.push(q);
    pick = pick.slice(0, flagged.length ? 6 : 3).sort((x, y) => x.start - y.start);
    const spans = pick.map(q => `${fmtT(q.start)}-${fmtT(q.end)} (${q.p_real.toFixed(2)})`).join(', ');
    const more = flagged.length > pick.length ? ` (+${flagged.length - pick.length} more)` : '';
    const where = flagged.length ? `; 4 s windows at or below the window threshold ${tw.lo.toFixed(2)} (code-synthesized): ${spans}${more}` : spans ? `; lowest-scoring 4 s windows: ${spans}` : '';
    const fix = v < 0.5 ? 'if the film should sound recorded or produced, replace oscillator / noise layers with real recordings and produced music' : 'if the film should sound recorded or produced, find and replace the layer that sounds synthetic';
    return [`${head}${where}: ${fix}; judge each stem on its own (a finished mix is harder to judge than its sources)`];
  }
  if (key === 'music_frac') {
    const gaps = merged((ev.music_windows ?? []).filter(([, mu]) => mu < MUSIC_P).map(([t]) => [t, Math.min(dur, t + AST_WIN)]));
    return [`music is heard in only ${(100 * v).toFixed(0)}% of 5 s windows (${rng}); no music at ${gaps.slice(0, 6).map(([x, y]) => `${fmtT(x)}-${fmtT(y)}`).join(', ')}: run one continuous track under the whole film and duck it under VO instead of stopping it`];
  }
  if (key === 'cuts_with_sound' && f.cut_sync) {
    const miss = missing(ev.visual, a.onsets), none = f.cut_sync.filter(item => item.status === 'no sound' || item.status === 'off').map(item => item.t), through = miss.length - none.length;
    const where = none.length ? `no sound at all at ${times(none)}: add a whoosh into the transition (peak on the cut), a hit or a UI click there` : 'every one has some sound under it';
    return [`${miss.length} of ${ev.visual.length} visual events have no onset (new attack) within +-100 ms (${rng}); ${where}${through > 0 ? `; ${through} have sound playing through them (a swell, music or a level peak) but no new attack: add an accent on the ones that matter` : ''}`];
  }
  if (key === 'cuts_with_sound') { const miss = missing(ev.visual, a.onsets); return [`${miss.length} of ${ev.visual.length} visual events have no onset (new attack) within +-100 ms (${rng}): add a whoosh into the transition (peak on the cut), a hit or a UI click at ${times(miss)}`]; }
  if (key === 'lra' || key === 'crest_lu') {
    const { ts, Ls } = a; let quietest = -1, loudest = 0;
    for (let i = 0; i < Ls.length; i++) { if (Ls[i] > Ls[loudest]) loudest = i; if (ts[i] > 0.1 * dur && ts[i] < 0.9 * dur && (quietest < 0 || Ls[i] < Ls[quietest])) quietest = i; }
    if (status === 'high' && quietest >= 0) {
      const quiet = `${fmtT(Math.max(0, ts[quietest] - 1.5))}-${fmtT(ts[quietest] + 1.5)} at ${Ls[quietest].toFixed(1)} LUFS short-term`;
      return key === 'lra'
        ? [`the loudness swings ${v.toFixed(1)} LU (LRA; ${rng}): the quietest body stretch is ${quiet}, the loudest 3 s sit around ${fmtT(ts[loudest])} (${Ls[loudest].toFixed(1)} LUFS); lift the quiet parts or compress the music bus 2-4 dB so the body holds`]
        : [`the loudest 3 s (around ${fmtT(ts[loudest])}, ${Ls[loudest].toFixed(1)} LUFS) stand ${v.toFixed(1)} LU above the integrated level (${rng}): the rest of the film plays quiet next to it; lift the body (quietest stretch ${quiet}) or tame that peak`];
    }
    return key === 'lra'
      ? [`loudness range (LRA) only ${v.toFixed(1)} LU (${rng}): the level never moves; give the film sections (a calmer VO or UI passage, a lift into the reveal) or ease the limiter`]
      : [`the loudest 3 s are only ${v.toFixed(1)} LU above integrated (${rng}): no moment stands out; let the main reveal / logo hit rise 2-3 LU above the body or ease the limiter`];
  }
  if (key === 'first_sound_s') {
    const before = Array.from(a.Lf).filter((_, i) => a.tf[i] < v), level = before.length ? energyMean(before) : null;
    return level !== null && level > -60
      ? [`nothing reaches body level until ${fmtT(v)} (before that the sound sits around ${level.toFixed(0)} LUFS, ${(m.lufs_i - level).toFixed(0)} LU under the body; ${rng}): raise the opening or start the music at 0:00`]
      : [`silence until ${fmtT(v)} (${rng}): start the music, ambience or a riser at 0:00`];
  }
  if (key === 'end_silence_s') return [`${v.toFixed(1)} s of dead air after the sound ends at ${fmtT(dur - v)}: trim the picture or let the final sting ring out over the end card (${rng})`];
  if (key === 'max_gap_s') {
    const { Lf, tf } = a, h = tf[1] - tf[0], gaps = []; let run = [];
    for (let i = 0; i < Lf.length; i++) {
      if (Lf[i] < m.lufs_i - 30) run.push(tf[i]);
      else if (run.length) { if (run.length * h >= 0.5 && run[0] > (m.first_sound_s || 0) && tf[i] < dur - (m.end_silence_s || 0)) gaps.push([run[0] - 0.05, run.at(-1) + 0.05]); run = []; }
    }
    return [`silent holes inside the film (longest ${v.toFixed(1)} s; ${rng}): ${gaps.slice(0, 6).map(([x, y]) => `${fmtT(x)}-${fmtT(y)}`).join(', ')}; keep a music bed or room tone under them, or make each one a deliberate stop-down that ends on a hit`];
  }
  if (key === 'final_lu') {
    const last = ev.visual.at(-1);
    return status === 'low'
      ? [`the final moment sits ${(-v).toFixed(1)} LU below the body: end on a logo sting / hit${last !== undefined ? ` at the last visual event (${fmtT(last)})` : ''} instead of fading away (${rng})`]
      : [`the final hit is ${v.toFixed(1)} LU above the body: pull it down 2-3 dB so it does not jump out (${rng})`];
  }
  if (key === 'onset_rate') return status === 'low'
    ? [`sparse: ${v.toFixed(1)} onsets/s (${rng}): use music with more rhythmic drive, or add UI foley (clicks, typing, ticks) on the on-screen actions`]
    : [`busy: ${v.toFixed(1)} onsets/s (${rng}): thin out the SFX layer and keep accents for the important moments`];
  if (key === 'hit_rate') {
    if (status !== 'low') return [`too many salient hits (${v.toFixed(2)}/s, ${rng}): keep the biggest for reveals, soften the rest by 3-6 dB`];
    const big = ev.visual.map((t, i) => [ev.visual_strength[i], t]).sort((x, y) => y[0] - x[0] || y[1] - x[1]).map(([, t]) => t);
    const candidates = missing(big, ev.hits).slice(0, 6).sort((x, y) => x - y);
    return [`${v === 0 ? 'no' : 'few'} salient hits (${v.toFixed(2)}/s, ${rng}): add impacts / accents (a hit, a sub drop, a snappy UI click) on the key moments${candidates.length ? ` - the biggest visual events without one: ${times(candidates)}` : ''}`];
  }
  if (key === 'intro_lu' || key === 'end_lu') {
    const intro = key === 'intro_lu', span = intro ? `0:00-${fmtT(0.1 * dur)}` : `${fmtT(0.9 * dur)}-${fmtT(dur)}`, part = intro ? 'opening' : 'ending';
    return status === 'low'
      ? [`the ${part} (${span}) sits ${(-v).toFixed(1)} LU below the body (${rng}): ${intro ? 'start closer to full level or shorten the build-up' : 'keep the energy up into the end card and finish on a sting'}`]
      : [`the ${part} (${span}) is ${v.toFixed(1)} LU louder than the body (${rng}): bring it down or lift the body`];
  }
  if (key === 'fade_s') return status === 'high' ? [`${v.toFixed(1)} s fade-out (${rng}): end on a sting with a short ring-out, or cut hard on the last picture cut`] : [`the end is cut hard; let the last hit ring out briefly (${rng})`];
  if (key in BAND_FIX) return [`${BAND_FIX[key][status === 'low' ? 0 : 1]} (${fmtValue(key, v)} share, ${rng})`];
  if (key === 'side_to_mid_db') return status === 'low'
    ? [`${f.mono ? 'the mix is mono (identical left and right channels' : `nearly mono (side ${v.toFixed(1)} dB vs mid`}; ${rng}): use stereo music and ambience, pan SFX with the motion`]
    : [`very wide (side ${v.toFixed(1)} dB vs mid; ${rng}): check the mono fold-down, narrow wide ambience / reverbs`];
  return [];
}

function tipsFor(f, flagged, pReal) {
  const ev = f.events, m = f.metrics, out = [], hi = REALNESS.file_thresholds.hi;
  const none = (f.cut_sync ?? []).filter(item => item.status === 'no sound' || item.status === 'off').map(item => item.t), peak = (f.cut_sync ?? []).filter(item => item.status === 'peak').map(item => item.t);
  if (none.length && m.cuts_with_sound !== null && !flagged.has('cuts_with_sound')) out.push(`${none.length} of ${ev.visual.length} visual events get no sound at all (no onset within 100 ms, no whoosh / riser peak within 300 ms, no level peak within 150 ms): ${times(none)}; give the ones that matter a whoosh into the cut, a hit or a UI click, or keep one as a deliberate stop-down${peak.length ? `; ${peak.length} more are met only by a level peak (a soft swell, or just the bed: check ${times(peak, 4)})` : ''}`);
  if (pReal !== null && !flagged.has('p_real') && pReal < hi && quietRealnessMiss(f, pReal)) {
    const { segments } = realnessWindows(f), low = segments.length ? Math.min(...segments.map(q => q.p_real)) : null;
    out.push(`realness not confirmed (p_real ${pText(pReal, REALNESS.file_thresholds)}, under the ${hi.toFixed(2)} 'real or pro-produced' line) but nothing synthetic was found${low !== null ? ` (no 4 s window leans synthesized; lowest ${low.toFixed(2)})` : ''}: no layer to replace on this evidence; a finished mix is harder to judge than its sources, so check the stems one by one if you have them`);
  }
  if (m.stopdowns_min === 0 && ev.visual.length) {
    let big = 0; ev.visual.forEach((t, i) => { if (ev.visual_strength[i] > ev.visual_strength[big] || (ev.visual_strength[i] === ev.visual_strength[big] && t > ev.visual[big])) big = i; });
    out.push(`no stop-downs: 4 of 7 references drop the sound out for 0.2-1 s right before a big hit; try one before the biggest visual change at ${fmtT(ev.visual[big])}`);
  }
  if (m.speech_frac !== null && m.speech_frac >= 0.5) out.push(`voice detected in ${(100 * m.speech_frac).toFixed(0)}% of windows: duck music 3-6 dB under the voice and keep SFX out of 1-4 kHz while it speaks`);
  return out;
}

const naReason = (key, f, useAst, useRealness) => key === 'p_real' ? (useRealness ? 'realness unavailable' : 'skipped by --fast')
  : key === 'music_frac' ? (useAst ? 'no AudioSet windows' : 'skipped by --fast')
    : key === 'cuts_with_sound' ? (f.video ? 'fewer than 3 visual events' : 'no picture: pass --video film.mp4')
      : SHAPE.includes(key) && f.short ? `clip under ${SHORT_S} s; the references are 20-93 s films` : 'not measurable on this file';

const verdictLine = res => `${res.verdict}${res.partial.length ? ` (partial: ${res.partial.join(' and ')} not checked)` : ''} - ${res.in_range} of ${res.scored} scored metrics in range (weighted ${(100 * (res.score || 0)).toFixed(0)}%), ${res.critical_issues} critical and ${res.major_issues} major issues.`;
function rangeText(row) {
  const [lo, hi] = row.range, show = x => row.metric === 'p_real' ? x.toFixed(2) : fmtValue(row.metric, x);
  if (row.weight === 'info') return row.typical && row.typical[0] !== null ? `refs p10-p90 ${show(row.typical[0])} .. ${show(row.typical[1])}` : '';
  if (lo === null && hi === null) return row.basis;
  return (hi === null ? `>= ${show(lo)}` : lo === null ? `<= ${show(hi)}` : `${show(lo)} .. ${show(hi)}`) + (row.basis !== 'references' ? ` (${row.basis})` : '');
}
function critiqueText(res) {
  const lines = [`sound critique: ${basename(res.path)} (${res.duration.toFixed(1)} s) vs ${res.profile_n} reference films (${res.profile})`, `VERDICT: ${verdictLine(res)}`];
  if (res.partial.length) lines.push(res.partial.length === 2 ? '  (run without --fast before shipping: realness and music presence are critical checks)' : `  (${res.partial.join(' and ')} could not be measured)`);
  if (res.actions.length) { lines.push('FIX FIRST (most important first):'); res.actions.forEach((x, i) => lines.push(`  ${i + 1}. [${x.weight}] ${x.action}`)); }
  for (const tip of res.tips) lines.push(`  tip: ${tip}`);
  const na = Object.entries(res.not_measured);
  if (na.length) lines.push(`NOT MEASURED: ${na.map(([why, keys]) => `${keys.join(', ')} (${why})`).join('; ')}`);
  lines.push(`SCORECARD ${''.padEnd(30)} ${'value'.padStart(11)}   ${'ok range'.padEnd(30)} ${'ref median'.padStart(11)}  status`);
  for (const r of res.metrics) {
    if (r.weight === 'info') continue;
    const value = r.value === null ? 'n.a.' : r.metric === 'p_real' ? pText(r.value, REALNESS.file_thresholds) : fmtValue(r.metric, r.value);
    lines.push(`  ${r.group.slice(0, 8).padEnd(8)} ${r.label.slice(0, 30).padEnd(30)} ${value.padStart(11)}   ${rangeText(r).slice(0, 30).padEnd(30)} ${(r.median === null ? '' : fmtValue(r.metric, r.median)).padStart(11)}  ${r.status}${r.status === 'ok' || r.status === 'n.a.' ? '' : ` (${r.weight})`}`);
  }
  if (res.arc.film && res.arc.refs_median) {
    const row = xs => xs.map(x => x === null ? '   -  ' : signed(x).padStart(6)).join(' ');
    lines.push('LOUDNESS ARC (LU vs integrated at 0%, 10% .. 100% of the film; not scored):', `  this film    ${row(res.arc.film)}`, `  refs median  ${row(res.arc.refs_median)}`);
  }
  lines.push('NOT SCORED (style choices, shown for context):');
  for (const r of res.metrics) if (r.weight === 'info' && r.value !== null) lines.push(`  ${r.label.slice(0, 44).padEnd(44)} ${(fmtValue(r.metric, r.value) + (r.chance !== undefined && r.chance !== null ? ` (chance ${fmtValue(r.metric, r.chance)})` : '')).padStart(24)}   ${rangeText(r)}`);
  if (res.realness?.verdict) lines.push(`realness: ${res.realness.verdict} (p_real ${res.realness.p_real ?? 'n.a.'})`);
  return lines.join('\n');
}

/** The scorecard of a soundtrack or film against the seven reference launch films, with the fixes to make first.
 *  `realness` is a function (path) => result of match.mjs's realness; pass null to skip it (the fast mode). */
export async function critique(path, { video, useAst = true, realness = null, profile = PROFILE } = {}) {
  const started = Date.now(), info = probe(path);
  if (info.probe_error || !info.codec) throw Error(info.has_video ? `${path} has no audio track` : `${path} is not a readable audio or video file`);
  if (info.duration < MIN_S) { const text = `${basename(path)} is shorter than ${MIN_S} s (${info.duration.toFixed(2)} s): nothing to score against launch films.`; return { path, duration: info.duration, verdict: 'n.a.', score: null, actions: [], tips: [], metrics: [], summary: text, text }; }
  const f = await filmMetrics(path, { video, useAst }), a = f.pass;
  if ((f.metrics.lufs_i ?? -70) <= -69.5) { const text = `${basename(path)} is silent (nothing above -70 LUFS): nothing to score against launch films.`; return { path, duration: f.duration, verdict: 'n.a.', score: null, actions: [], tips: [], metrics: [], summary: text, text }; }
  const values = { ...f.metrics, p_real: null };
  if (realness) { try { f.realness = await realness(path); values.p_real = f.realness.p_real; } catch (error) { f.realness = { error: String(error.message ?? error) }; } }
  // Each visual event matched to the sound that answers it; the list of onsets is the fallback when this fails.
  if (f.events.visual.length) { try { const { left, right } = decodeStereo(path, info.channels), heard = detectEvents(left, right); f.cut_sync = sync(f.events.visual, heard.events, heard.levels, f.fps ? 1 / f.fps : null); } catch { f.cut_sync = null; } }
  const card = scorecard(values, profile, f.chance, f.lossy), actions = [];
  for (const row of card.metrics) if (row.status === 'low' || row.status === 'high') {
    const w = W[row.weight], tol = SPEC[row.metric][1], limit = row.status === 'low' ? row.range[0] : row.range[1];
    row.actions = actionsFor(row.metric, row.status, row.value, f, a, profile.metrics[row.metric] ?? {});
    for (const action of row.actions) actions.push({ metric: row.metric, weight: WEIGHT[w], w, dist: Math.abs(row.value - limit) / Math.max(tol, 1e-3), action });
  }
  actions.sort((x, y) => y.w - x.w || y.dist - x.dist);
  const partial = [['realness', 'p_real'], ['music presence', 'music_frac']].filter(([, key]) => values[key] === null).map(([name]) => name);
  const { metrics, ...summary } = card, ev = f.events;
  const res = { path, video: f.video, duration: f.duration, profile_n: profile.n, lossy: f.lossy, profile: 'bundled launch films', ...summary, partial,
    actions: actions.map(({ weight, metric, action }) => ({ weight, metric, action })), tips: tipsFor(f, new Set(actions.map(x => x.metric)), values.p_real), metrics,
    events: { visual: ev.visual, visual_without_onset: missing(ev.visual, a.onsets), visual_without_any_sound: f.cut_sync ? f.cut_sync.filter(item => item.status === 'no sound' || item.status === 'off').map(item => item.t) : null, cut_sync: f.cut_sync ?? null, visual_without_hit: missing(ev.visual, ev.hits), hits: ev.hits, stopdowns: ev.stopdowns },
    arc: { film: f.arc, refs_median: profile.arc?.median, refs_p10: profile.arc?.p10, refs_p90: profile.arc?.p90 }, realness: f.realness ?? null };
  res.not_measured = {};
  for (const row of metrics) if (row.status === 'n.a.' && row.weight !== 'info') (res.not_measured[naReason(row.metric, f, useAst, Boolean(realness))] ??= []).push(row.metric);
  const first = actions[0]?.action;
  res.summary = `${basename(path)} vs ${profile.n} reference films: ${verdictLine(res)}${first ? ` Fix first: ${first}${first.endsWith('.') ? '' : '.'}` : ' Nothing to fix against the references.'}`;
  res.seconds = Number(((Date.now() - started) / 1000).toFixed(1));
  res.timing = f.timing;
  res.text = critiqueText(res);
  res.film = { metrics: f.metrics, chance: f.chance, events: f.events, onsets: a.onsets, tempo: a.tempo };
  return res;
}
