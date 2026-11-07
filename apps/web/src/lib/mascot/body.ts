import { MODE_DRAWS, resolvePreset } from 'thinking-orbs/engine';

const ribbonPreset = resolvePreset('composing', 64);
const ribbonDraw = MODE_DRAWS[ribbonPreset.mode];

/** The exact composing orb engine/preset used by Syka, at its original proportions (the logo). */
export function drawSykaOrbBody(ctx: CanvasRenderingContext2D, size: number, seconds: number, dark = true) {
  const t = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  ctx.save(); ctx.scale(size / 100, size / 100);
  ctx.translate(12, 4); ctx.scale(76 / 64, 76 / 64);
  ribbonDraw(ctx, 64, t * ribbonPreset.speed * .45, dark, ribbonPreset.opts);
  ctx.restore();
}
