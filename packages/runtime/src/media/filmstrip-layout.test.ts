import { describe, expect, it, vi } from 'vitest';

vi.mock('../actions/assets', () => ({ getAssetFile: vi.fn(), getAsset: () => undefined, getSequenceFrameRate: () => 30 }));
vi.mock('mediabunny', () => ({}));

const { changeCandidateRate, filmstripLayout, filmstripSheets, selectChangedFrames } = await import('./transcode');

const flat = (value: number) => new Uint8Array(16).fill(value);

describe('filmstrip layout', () => {
  it('keeps vertical cells wide enough to carry a timestamp', () => {
    const layout = filmstripLayout(1080 / 1920, 60, 30, 1);
    expect(layout.thumbnailWidthInTokens).toBeGreaterThanOrEqual(6);
    expect(layout.columns * layout.thumbnailWidthInTokens).toBeLessThanOrEqual(64);
    expect(layout.rows * (layout.thumbnailHeightInTokens + 1)).toBeLessThanOrEqual(52);
    // A cell close to the frame's shape: letterboxing, not slivers.
    expect(Math.abs(layout.thumbnailWidthInTokens / layout.thumbnailHeightInTokens - 1080 / 1920)).toBeLessThan(0.06);
  });

  it('keeps the usual landscape grid and reports its sampling step', () => {
    const layout = filmstripLayout(1366 / 768, 153.342, 30, 1);
    expect(layout).toMatchObject({ thumbnailHeightInTokens: 7, rows: 6 });
    expect(layout.secondsPerColumn).toBeCloseTo(153.342 / layout.cells, 6);
  });

  it('never samples closer than one frame apart', () => {
    expect(filmstripLayout(16 / 9, 0.5, 30, 1).secondsPerColumn).toBeCloseTo(1 / 30, 6);
  });
});

describe('filmstrip frames chosen by change', () => {
  it('keeps a one-frame flash and the return from it, with few frames for the quiet stretch', () => {
    const frames = Array.from({ length: 240 }, (_, n) => flat(n === 120 ? 200 : 10));
    const kept = selectChangedFrames(frames, 0.25, 30);
    expect(kept).toContain(120);
    expect(kept).toContain(121);
    expect(kept.length).toBeLessThanOrEqual(30);
    expect(kept[0]).toBe(0);
  });

  it('never leaves a quiet stretch longer than the even floor', () => {
    const frames = Array.from({ length: 600 }, () => flat(10));
    const kept = selectChangedFrames(frames, 0.25, 30);
    const gaps = kept.slice(1).map((n, i) => n - kept[i]!);
    expect(Math.max(...gaps) * 0.25).toBeLessThanOrEqual(150 / (30 * 0.4) + 0.25);
    expect(kept.length).toBeGreaterThan(5);
  });

  it('stays within the budget when everything changes, and keeps the biggest changes', () => {
    const frames = Array.from({ length: 400 }, (_, n) => flat(n % 100 === 0 ? (n / 100) * 60 : Math.floor(n / 100) * 60 + (n % 2)));
    const kept = selectChangedFrames(frames, 0.25, 12);
    expect(kept.length).toBeLessThanOrEqual(12);
    for (const cut of [100, 200, 300]) expect(kept).toContain(cut);
  });

  it('adds sheets with the duration and reads short windows densely', () => {
    expect(filmstripSheets(undefined, 12)).toBe(1);
    expect(filmstripSheets(undefined, 153)).toBe(2);
    expect(filmstripSheets(undefined, 3600)).toBe(4);
    expect(filmstripSheets(9, 12)).toBe(6);
    expect(changeCandidateRate(12, 30)).toBe(8);
    expect(changeCandidateRate(153, 30)).toBe(4);
    expect(changeCandidateRate(3600, 30)).toBeCloseTo(1 / 3, 6);
  });
});
