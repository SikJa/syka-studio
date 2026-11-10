import { describe, expect, it } from 'vitest';
import { FrameTrack, detectShots, thumbSize } from '../src/host/shot-detector';

const W = 96, H = 54, FPS = 30;
type Picture = (x: number, y: number) => [number, number, number];
// Two pictures with nothing in common, textured like footage so their colours spread over many histogram bins.
const warm: Picture = (x, y) => [150 + 70 * Math.sin(x / 5) + 20 * Math.cos(y / 7), 90 + 50 * Math.sin((x + y) / 9), 40 + 25 * Math.cos(x / 3)];
const cold: Picture = (x, y) => [50 + 30 * Math.cos(y / 4), 120 + 60 * Math.sin(y / 6 + x / 11), 190 + 55 * Math.cos((x - y) / 8)];
const frame = (picture: Picture, gain = 1, lift = 0): Uint8Array => {
  const out = new Uint8Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) picture(x, y).forEach((value, channel) => { out[(y * W + x) * 3 + channel] = Math.max(0, Math.min(255, Math.round(value * gain + lift))); });
  return out;
};
const blend = (a: Picture, b: Picture, t: number): Picture => (x, y) => a(x, y).map((value, channel) => value * (1 - t) + b(x, y)[channel]! * t) as [number, number, number];
const track = (frames: Uint8Array[]) => { const result = new FrameTrack(FPS, W, H); for (const item of frames) result.push(item); return result; };
const repeat = (count: number, make: (index: number) => Uint8Array) => Array.from({ length: count }, (_, index) => make(index));

describe('shot detector', () => {
  it('finds a hard cut on its exact frame and reports times in seconds', () => {
    const shots = detectShots(track([...repeat(45, () => frame(warm)), ...repeat(45, () => frame(cold))]));
    expect(shots.map(shot => [shot.startFrame, shot.endFrame, shot.transition])).toEqual([[0, 45, 'start'], [45, 90, 'cut']]);
    expect(shots[1]).toMatchObject({ start: 1.5, end: 3 });
  });

  it('calls a dip to black a fade and a blend between two pictures a dissolve', () => {
    // Most of a second down to black and most of a second back up, as an editor's fade.
    const fade = detectShots(track([...repeat(40, () => frame(warm)), ...repeat(24, i => frame(warm, 1 - (i + 1) / 24)), ...repeat(5, () => frame(warm, 0)),
      ...repeat(24, i => frame(cold, (i + 1) / 24)), ...repeat(40, () => frame(cold))]));
    expect(fade.map(shot => shot.transition)).toEqual(['start', 'fade']);
    const dissolve = detectShots(track([...repeat(45, () => frame(warm)), ...repeat(29, i => frame(blend(warm, cold, (i + 1) / 30))), ...repeat(45, () => frame(cold))]));
    expect(dissolve.map(shot => shot.transition)).toEqual(['start', 'dissolve']);
    // The boundary sits inside the blend, not at one of its ends.
    expect(dissolve[1]!.startFrame).toBeGreaterThan(46); expect(dissolve[1]!.startFrame).toBeLessThan(73);
  });

  it('does not cut on a one-frame flash nor on a picture that only gets brighter', () => {
    const flash = [...repeat(40, () => frame(warm)), frame(warm, 1, 120), ...repeat(40, () => frame(warm))];
    expect(detectShots(track(flash))).toHaveLength(1);
    expect(detectShots(track(repeat(90, i => frame(warm, 0.6 + i / 300))))).toHaveLength(1);
  });

  it('keeps the shape of the source in the thumbnail', () => {
    expect(thumbSize(1920, 1080)).toEqual({ width: 96, height: 54 });
    expect(thumbSize(1080, 1920)).toEqual({ width: 96, height: 170 });
    expect(detectShots(new FrameTrack(FPS, W, H))).toEqual([]);
  });
});
