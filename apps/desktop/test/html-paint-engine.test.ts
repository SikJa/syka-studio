import { describe, expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// What `<html>` boxes need from the engine and from the editor's canvas. The drawing itself is checked against the
// real Electron by `node scripts/qa-html-paint-groups.mjs`; these two keep the conditions it depends on from being
// undone by an edit that looks unrelated.
describe('html-in-canvas engine requirements', () => {
  it('ships an Electron whose Chromium keeps nested groups in the paint record of an <html> box', async () => {
    // Chromium 150 (Electron 43) left out of the record every nested group that ended in two or more compositor
    // layers — a fading, filtered, masked or scaled parent with children far apart — so boxes drew empty or with
    // only their last layer. Fixed in Chromium 151.0.7875 (crbug 519251256, 522872457): Electron 44 is the first with it.
    const pkg = JSON.parse(await readFile(resolve(__dirname, '../package.json'), 'utf8'));
    const major = Number(String(pkg.devDependencies.electron).match(/\d+/)?.[0]);
    expect(major).toBeGreaterThanOrEqual(44);
  });

  it('keeps backface-visibility off the editor canvas: its <html> roots would crash the renderer', async () => {
    // From Chromium 152 a hidden backface above a fading, scaled or filtered group with a 3D-transformed child
    // crashes the renderer, and the roots of every `<html>` box are children of this canvas.
    const source = await readFile(resolve(__dirname, '../../web/src/engine/canvas.tsx'), 'utf8');
    const canvas = source.match(/<canvas[^>]*>/)?.[0] ?? '';
    expect(canvas).toContain("translateZ(0)");
    expect(canvas).not.toMatch(/backface/i);
  });
});
