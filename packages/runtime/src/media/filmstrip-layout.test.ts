import { describe, expect, it, vi } from 'vitest';

vi.mock('../actions/assets', () => ({ getAssetFile: vi.fn(), getAsset: () => undefined, getSequenceFrameRate: () => 30 }));
vi.mock('mediabunny', () => ({}));

const { filmstripLayout } = await import('./transcode');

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
