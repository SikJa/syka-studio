/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Shot boundaries of a video: hard cuts, jump cuts inside one take, fades through black or white
// and cross-dissolves. It reads a tiny thumbnail of every frame and combines a colour-histogram
// distance with a pixel difference, with thresholds relative to the activity around each frame,
// so flicker and fast motion do not count as cuts.
//
// Ported from rea-video's `rea_video/shots.py` (github.com/JuneYaooo/rea-video, commit 89e27e0,
// Apache-2.0; see CREDITS.md). Changed for Syka: TypeScript on raw RGB frames instead of OpenCV;
// the optical-flow test that tells a camera move from a dissolve is a search for the best global
// shift; wipes and motion-graphics beats are not ported.

import { spawn, type ChildProcess } from 'node:child_process';
import { killTree } from './env';

export const THUMB_WIDTH = 96;
const JUMP_MIN_CHANGED = 0.17, JUMP_RATIO = 2.5, JUMP_QUIET = 2, JUMP_MIN_RETURN = 0.7;
const SHORT_SHOT_SECONDS = 0.12;
const H_BINS = 16, S_BINS = 4, V_BINS = 4;

export type Transition = 'start' | 'cut' | 'jump' | 'fade' | 'dissolve' | 'flash';
export type DetectedShot = { startFrame: number; endFrame: number; start: number; end: number; transition: Transition; strength: number };

const mean = (values: ArrayLike<number>, from = 0, to = values.length): number => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += values[i]!;
  return to > from ? sum / (to - from) : 0;
};
const median = (values: number[]): number => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b), middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
};
const deviation = (values: ArrayLike<number>): number => {
  const average = mean(values);
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += (values[i]! - average) ** 2;
  return Math.sqrt(sum / Math.max(1, values.length));
};
const meanAbsDiff = (a: Uint8Array, b: Uint8Array): number => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i]! - b[i]!);
  return sum / a.length;
};
/** Median of the neighbours of each sample, the sample itself left out. */
function localMedian(values: number[], radius: number): number[] {
  return values.map((_, i) => median([...values.slice(Math.max(0, i - radius), i), ...values.slice(i + 1, Math.min(values.length, i + radius + 1))]));
}

/** What the detector keeps of each frame: the measures against the previous one and a small grey thumbnail. */
export class FrameTrack {
  readonly fps: number;
  readonly width: number;
  readonly height: number;
  readonly histDist: number[] = [];
  readonly pixDiff: number[] = [];
  readonly changed: number[] = [];
  readonly luma: number[] = [];
  readonly spread: number[] = [];
  readonly thumbs: Uint8Array[] = [];
  private previousHist: Float32Array | null = null;

  constructor(fps: number, width: number, height: number) { this.fps = fps; this.width = width; this.height = height; }
  get length(): number { return this.thumbs.length; }

  /** One frame as packed RGB, width × height × 3 bytes. */
  push(rgb: Uint8Array): void {
    const pixels = this.width * this.height, grey = new Uint8Array(pixels), hist = new Float32Array(H_BINS * S_BINS * V_BINS);
    for (let p = 0, o = 0; p < pixels; p++, o += 3) {
      const r = rgb[o]!, g = rgb[o + 1]!, b = rgb[o + 2]!;
      grey[p] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      // HSV as OpenCV's 8-bit conversion: hue 0..180, saturation and value 0..255.
      const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
      let hue = 0;
      if (delta > 0) {
        if (max === r) hue = ((g - b) / delta) * 30;
        else if (max === g) hue = ((b - r) / delta) * 30 + 60;
        else hue = ((r - g) / delta) * 30 + 120;
        if (hue < 0) hue += 180;
      }
      const saturation = max === 0 ? 0 : (delta * 255) / max;
      hist[Math.min(H_BINS - 1, Math.floor((hue * H_BINS) / 180)) * S_BINS * V_BINS + Math.min(S_BINS - 1, Math.floor(saturation / 64)) * V_BINS + Math.min(V_BINS - 1, max >> 6)]! += 1 / pixels;
    }
    const spread = deviation(grey), previous = this.thumbs.at(-1);
    if (!previous || !this.previousHist) { this.histDist.push(0); this.pixDiff.push(0); this.changed.push(0); }
    else {
      // Bhattacharyya distance between the two normalised histograms.
      let overlap = 0;
      for (let i = 0; i < hist.length; i++) overlap += Math.sqrt(hist[i]! * this.previousHist[i]!);
      this.histDist.push(Math.sqrt(Math.max(0, 1 - overlap)));
      const threshold = Math.max(6, 0.35 * Math.min(spread, this.spread.at(-1)!));
      let sum = 0, moved = 0;
      for (let i = 0; i < pixels; i++) { const d = Math.abs(grey[i]! - previous[i]!); sum += d; if (d > threshold) moved++; }
      this.pixDiff.push(sum / pixels / 255);
      this.changed.push(moved / pixels);
    }
    this.luma.push(mean(grey)); this.spread.push(spread); this.thumbs.push(grey); this.previousHist = hist;
  }
}

/** How far the picture stays away after frame i, relative to the jump into it: about 1 for a cut, well below when a flash fades back. */
function returns(thumbs: Uint8Array[], i: number, span = 4): number {
  if (i < 1 || i + 1 >= thumbs.length) return 1;
  const current = thumbs[i]!, first = meanAbsDiff(current, thumbs[i - 1]!) + 1e-6;
  let best = Infinity;
  for (let j = Math.max(0, i - 3); j < i; j++) {
    const jump = meanAbsDiff(current, thumbs[j]!) + 1e-6;
    if (jump < 0.2 * first) continue;
    let later = Infinity;
    for (let k = i + 1; k < Math.min(thumbs.length, i + 1 + span); k++) later = Math.min(later, meanAbsDiff(thumbs[k]!, thumbs[j]!));
    best = Math.min(best, later / jump);
  }
  return best === Infinity ? 1 : best;
}
/** A strobe or light flicker: brighter than just before, mostly gone two frames later, and the picture comes back. */
function briefFlash(track: FrameTrack, i: number): boolean {
  const before = Math.min(...track.luma.slice(Math.max(0, i - 3), i)), rise = track.luma[i]! - before;
  if (rise <= 5 || i + 2 >= track.length) return false;
  return track.luma[i + 2]! - before < 0.5 * rise && returns(track.thumbs, i) < 0.6;
}
/** Frame i looks like the picture two or three frames earlier again: the end of a one- or two-frame glitch. */
function backToBefore(thumbs: Uint8Array[], i: number): boolean {
  if (i < 3) return false;
  const first = meanAbsDiff(thumbs[i]!, thumbs[i - 1]!) + 1e-6;
  return Math.min(meanAbsDiff(thumbs[i]!, thumbs[i - 3]!), meanAbsDiff(thumbs[i]!, thumbs[i - 2]!)) < 0.3 * first;
}
/** Same camera and background, the subject jumps in one frame while both sides are steady: a talking-head jump cut or a punch-in. */
function jumpCut(track: FrameTrack, i: number): boolean {
  if (i < 4 || i + 4 > track.length) return false;
  const c = track.changed, d = track.pixDiff;
  if (c[i]! < JUMP_MIN_CHANGED) return false;
  const sideChanged = Math.max(median(c.slice(Math.max(0, i - 6), i)), median(c.slice(i + 1, i + 7)));
  const sideDiff = Math.max(median(d.slice(Math.max(0, i - 6), i)), median(d.slice(i + 1, i + 7)));
  if (c[i]! < JUMP_RATIO * (sideChanged + 0.02) || d[i]! < 2 * (sideDiff + 0.004)) return false;
  if (Math.max(...c.slice(i - JUMP_QUIET, i), ...c.slice(i + 1, i + 1 + JUMP_QUIET)) > 0.5 * c[i]!) return false;
  return returns(track.thumbs, i) >= JUMP_MIN_RETURN;
}
/** The picture changes as fast just before and after the window as inside it: an animated gradient, not a cross-fade. */
function steadyMorph(thumbs: Uint8Array[], i: number, k: number): boolean {
  const rate = (from: number, to: number): number | null => {
    const a = Math.max(0, from), b = Math.min(thumbs.length - 1, to);
    return b - a < k ? null : (meanAbsDiff(thumbs[b]!, thumbs[a]!) * 2 * k) / (b - a);
  };
  const middle = rate(i - k, i + k), around = [rate(i - 3 * k, i - k), rate(i + k, i + 3 * k)].filter((value): value is number => value !== null);
  return !!middle && around.length > 0 && middle < 1.3 * Math.max(...around);
}
/** b is mostly a shifted copy of a (a pan or a move), so the change between them is movement, not new content fading in. */
function motionExplains(a: Uint8Array, b: Uint8Array, width: number, height: number): boolean {
  const reach = 5, margin = reach + 1;
  if (width <= 2 * margin || height <= 2 * margin) return false;
  const difference = (dx: number, dy: number): number => {
    let sum = 0, count = 0;
    for (let y = margin; y < height - margin; y++) for (let x = margin; x < width - margin; x++) { sum += Math.abs(b[(y + dy) * width + x + dx]! - a[y * width + x]!); count++; }
    return sum / count;
  };
  const before = difference(0, 0);
  let after = before;
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) after = Math.min(after, difference(dx, dy));
  return after < 0.45 * before;
}
/** A cut that opens on a bright flash decaying into the new shot: seconds until the brightness settles, or 0. */
function flashSeconds(luma: number[], start: number, end: number, fps: number): number {
  if (start < 1 || end - start < 3) return 0;
  const before = median(luma.slice(Math.max(0, start - 3), start));
  const rest = luma.slice(start + 1, end), settle = median(rest.slice(-Math.max(1, Math.min(end - start - 1, Math.floor(fps)))));
  const jump = luma[start]! - Math.max(before, settle);
  if (jump < 40) return 0;
  let k = start;
  while (k + 1 < end && luma[k + 1]! - settle > 0.2 * jump) k++;
  return k === start || k - start > fps * 1.5 ? 0 : (k + 1 - start) / fps;
}

export function detectShots(track: FrameTrack, options: { minShotSeconds?: number; cutThreshold?: number } = {}): DetectedShot[] {
  const n = track.length, fps = track.fps, cutThreshold = options.cutThreshold ?? 0.30;
  if (!n) return [];
  const score = track.histDist.map((distance, i) => (i === 0 ? 0 : 0.6 * distance + 0.4 * Math.min(1, Math.max(0, track.pixDiff[i]! * 4))));
  const radius = Math.max(4, Math.round(fps * 0.5)), base = localMedian(score, radius);
  const changed = track.changed, changedBase = localMedian(changed, radius);
  const boundaries = new Map<number, { kind: Transition; strength: number }>();

  // 1) Hard cuts: a spike well above the local activity that changes most of the frame.
  for (let i = 1; i < n; i++) {
    const s = score[i]!;
    const strong = s > cutThreshold && s > base[i]! * 2.5 + 0.06 && changed[i]! > 0.25;
    const relative = changed[i]! > 0.45 && changed[i]! > changedBase[i]! * 3 + 0.2 && s > base[i]! * 4 + 0.03;
    // A one-frame swap between two still layouts (slides, cards): less of the frame changes, but the colours jump and the picture before was frozen.
    const stillSwap = s > cutThreshold && track.histDist[i]! > 0.25 && changed[i]! > 0.18 && changedBase[i]! < 0.01 && s > base[i]! * 5 + 0.1 && i >= 3 && Math.max(...track.pixDiff.slice(i - 3, i)) < 1e-3;
    const jump = jumpCut(track, i);
    if (!(strong || relative || stillSwap || jump)) continue;
    if (briefFlash(track, i) || backToBefore(track.thumbs, i)) continue;
    // A jump cut keeps the camera setup: same colours, less than half the frame changes.
    const sameTake = jump && track.histDist[i]! < 0.4 && changed[i]! < 0.5;
    boundaries.set(i, { kind: sameTake ? 'jump' : 'cut', strength: Math.max(s, changed[i]!) });
  }

  // 2) Fades through black or white: the brightness goes to an extreme, through an almost uniform frame, and comes back.
  const low = Math.min(10, median(track.luma) * 0.35), extreme = track.luma.map(value => value < low || value > 248);
  const fadeZones: [number, number][] = [];
  for (let i = 0; i < n;) {
    if (!extreme[i]) { i++; continue; }
    let j = i;
    while (j < n && extreme[j]) j++;
    const flat = Math.min(...track.spread.slice(i, j)) < 4;
    if (i > 0 && j < n && j - i <= fps * 2.5 && flat) {
      // Not in rea-video: a cut found on the way into or out of the dip is the fade itself, so it takes its name.
      // Only a real fade: already dimmed on the way in and still dim on the way out. A straight cut to a dark card stays a cut.
      // Dim against the level each shot has a second away, so a scene that is dark all along does not count.
      const second = Math.round(fps), levelBefore = median(track.luma.slice(Math.max(0, i - 2 * second), Math.max(1, i - second))), levelAfter = median(track.luma.slice(Math.min(n - 1, j + second), Math.min(n, j + 2 * second)));
      const gradual = track.luma[i - 1]! < 0.6 * levelBefore && track.luma[j]! < 0.6 * levelAfter;
      const inside = gradual ? [...boundaries.keys()].filter(frame => frame >= i - 1 && frame <= j + 1) : [];
      for (const frame of inside) boundaries.set(frame, { kind: 'fade', strength: boundaries.get(frame)!.strength });
      if (!inside.length && ![...boundaries.keys()].some(frame => Math.abs(j - frame) < radius)) boundaries.set(j, { kind: 'fade', strength: 0.5 });
      // The ramps down to the dip and up from it are blends with black or white: they belong to this fade, not to a dissolve.
      if (gradual) fadeZones.push([i - Math.round(fps), j + Math.round(fps)]);
    }
    i = j;
  }

  // 3) Cross-dissolves: frame i is a linear blend of the frames k before and k after. A move also changes the picture
  //    over 2k frames, but its middle frame is not a blend of its ends, so the blend residual separates them.
  if (n > 2 * fps) {
    const pixels = track.width * track.height;
    for (const k of [...new Set([Math.max(2, Math.round(fps * 0.12)), Math.max(3, Math.round(fps * 0.2)), Math.max(5, Math.round(fps * 0.45))])].sort((a, b) => a - b)) {
      const candidates: { frame: number; residual: number }[] = [];
      for (let i = k; i < n - k; i++) {
        if (fadeZones.some(([from, to]) => i >= from && i <= to) || Math.max(...score.slice(i - k + 1, i + k + 1)) >= cutThreshold) continue;
        const A = track.thumbs[i - k]!, B = track.thumbs[i + k]!, M = track.thumbs[i]!;
        const threshold = Math.max(6, 0.35 * Math.min(track.spread[i - k]!, track.spread[i + k]!));
        let far = 0, denominator = 0, numerator = 0, total = 0;
        for (let p = 0; p < pixels; p++) { const d = B[p]! - A[p]!; if (Math.abs(d) > threshold) far++; denominator += d * d; numerator += (M[p]! - A[p]!) * d; total += Math.abs(d); }
        if (far / pixels < 0.15 || denominator <= 0) continue;
        const alpha = numerator / denominator;
        if (alpha < 0.2 || alpha > 0.8) continue;
        let residual = 0;
        for (let p = 0; p < pixels; p++) residual += Math.abs(M[p]! - (A[p]! + alpha * (B[p]! - A[p]!)));
        residual = residual / pixels / (total / pixels + 1e-6);
        if (residual < 0.20 && !steadyMorph(track.thumbs, i, k) && !motionExplains(A, B, track.width, track.height)) candidates.push({ frame: i, residual });
      }
      candidates.sort((a, b) => a.residual - b.residual);
      for (const { frame, residual } of candidates) if ([...boundaries.keys()].every(other => Math.abs(frame - other) > 2 * k)) boundaries.set(frame, { kind: 'dissolve', strength: Math.round((1 - residual) * 1000) / 1000 });
    }
  }

  // Assemble shots. Boundaries closer than the minimum length are one transition: keep the strongest. A very short shot
  // survives between two clean hard cuts (a four-frame insert in a fast edit).
  const cleanCut = (frame: number) => { const boundary = boundaries.get(frame); return !!boundary && (boundary.kind === 'cut' || boundary.kind === 'jump') && boundary.strength >= 0.35; };
  const minLength = Math.max(1, Math.round((options.minShotSeconds ?? 0.35) * fps)), shortLength = Math.max(1, Math.round(SHORT_SHOT_SECONDS * fps));
  const kept: number[] = [];
  for (const frame of [...boundaries.keys()].sort((a, b) => a - b)) {
    const previous = kept.at(-1) ?? 0, gap = frame - previous;
    const held = Math.max(0, ...changed.slice(previous + 1, frame)) < 0.3;
    if (gap >= minLength || (gap >= shortLength && cleanCut(frame) && (!kept.length || cleanCut(previous)) && held)) kept.push(frame);
    else if (kept.length && boundaries.get(frame)!.strength > boundaries.get(previous)!.strength && frame - (kept.at(-2) ?? 0) >= shortLength) kept[kept.length - 1] = frame;
  }
  if (kept.length && n - kept.at(-1)! < minLength) kept.pop();
  const shots: DetectedShot[] = [];
  let start = 0, transition: Transition = 'start', strength = 0;
  for (const frame of [...kept, n]) {
    const opensOnFlash = transition === 'cut' && flashSeconds(track.luma, start, frame, fps) > 0;
    shots.push({ startFrame: start, endFrame: frame, start: start / fps, end: frame / fps, transition: opensOnFlash ? 'flash' : transition, strength: Math.round(strength * 1000) / 1000 });
    if (frame < n) ({ kind: transition, strength } = boundaries.get(frame)!);
    start = frame;
  }
  return shots;
}

/** The thumbnail size for a source: THUMB_WIDTH wide, even height, the source's shape. */
export function thumbSize(width: number, height: number): { width: number; height: number } {
  return { width: THUMB_WIDTH, height: Math.max(2, Math.round((THUMB_WIDTH * height) / width / 2) * 2) };
}

/** Size and frame rate of a source, as FFmpeg has to be asked for it. */
export type Picture = { width: number; height: number; fps: number; rate: string };
/** From an ffprobe video stream (width, height, avg_frame_rate or r_frame_rate); undefined when it does not say. */
export function pictureOf(stream: { width?: unknown; height?: unknown; avg_frame_rate?: unknown; r_frame_rate?: unknown } | undefined): Picture | undefined {
  const text = String(stream?.avg_frame_rate && stream.avg_frame_rate !== '0/0' ? stream.avg_frame_rate : stream?.r_frame_rate ?? '');
  const [top, bottom] = text.split('/').map(Number), fps = top! > 0 ? top! / (bottom! > 0 ? bottom! : 1) : 0;
  const width = Number(stream?.width), height = Number(stream?.height);
  return width > 0 && height > 0 && fps > 0 && fps <= 120 ? { width, height, fps, rate: bottom! > 0 ? `${top}/${bottom}` : String(top) } : undefined;
}
/** Frames the detector keeps at once: about 190 MB of thumbnails. */
export const MAX_TRACK_FRAMES = 36000;
/**
 * A grey thumbnail of every frame of the range, read from FFmpeg as raw pixels. Every frame while they fit in
 * memory (about 5 KB each); a longer range is read at fewer frames per second.
 */
export function readFrameTrack(options: { ffmpeg: string; source: string; offset: number; duration: number; picture: Picture; env?: Record<string, string>; child?(process: ChildProcess, running: boolean): void }): Promise<FrameTrack> {
  const { picture, duration } = options, fits = Math.floor(MAX_TRACK_FRAMES / duration), decimated = picture.fps > fits, fps = decimated ? Math.max(4, fits) : picture.fps;
  const size = thumbSize(picture.width, picture.height), bytes = size.width * size.height * 3, track = new FrameTrack(fps, size.width, size.height);
  return new Promise((resolve, reject) => {
    const process = spawn(options.ffmpeg, ['-nostdin', '-hide_banner', '-loglevel', 'error', '-ss', String(options.offset), '-t', String(duration), '-i', options.source, '-an',
      '-vf', `fps=${decimated ? fps : picture.rate},scale=${size.width}:${size.height}`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], { windowsHide: true, env: options.env, stdio: ['ignore', 'pipe', 'pipe'] });
    options.child?.(process, true);
    let pending: Buffer = Buffer.alloc(0), expired = false;
    const timer = setTimeout(() => { expired = true; void killTree(process); }, 180000 + duration * 1000); timer.unref();
    process.stderr!.resume();
    process.stdout!.on('data', (chunk: Buffer) => {
      pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      let at = 0; for (; pending.length - at >= bytes; at += bytes) track.push(pending.subarray(at, at + bytes));
      pending = pending.subarray(at);
    });
    process.on('error', error => { clearTimeout(timer); options.child?.(process, false); reject(error); });
    process.on('close', code => { clearTimeout(timer); options.child?.(process, false); if (code !== 0 || expired) reject(Error('No se pudieron leer los cuadros.')); else resolve(track); });
  });
}
