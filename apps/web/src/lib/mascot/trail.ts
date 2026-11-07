import type { MascotTrail } from './types';

/**
 * What the mascot leaves behind while it travels. The canvas exists only for the length of a
 * journey, at half resolution, and is removed afterwards: while the mascot is at home this costs nothing.
 */
export type TrailPainter = { canvas: HTMLCanvasElement; update(x: number, y: number, size: number, speed: number, dt: number, source: HTMLCanvasElement | null): void; dispose(): void };

type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number };
const SCALE = .5;

export function createTrail(kind: MascotTrail, intensity: number, accentRgb: string): TrailPainter | null {
  if (kind === 'ninguna') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(innerWidth * SCALE); canvas.height = Math.ceil(innerHeight * SCALE);
  canvas.className = 'syka-mascot-trail'; canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '54' });
  document.body.append(canvas);
  const g = canvas.getContext('2d')!, history: { x: number; y: number }[] = [], particles: Particle[] = [], echoes: { x: number; y: number; size: number; at: number }[] = [];
  let lastEcho = 0;
  const tint = Math.min(3.5, Math.max(.5, intensity));
  return {
    canvas,
    update(x, y, size, speed, dt, source) {
      const now = performance.now(), fast = speed > 120;
      g.setTransform(SCALE, 0, 0, SCALE, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      history.push({ x, y }); while (history.length > Math.round(14 * tint)) history.shift();
      if (kind === 'particulas') {
        if (fast) for (let i = 0; i < Math.round(2 * tint); i++) particles.push({ x: x + (Math.random() - .5) * size * .3, y: y + (Math.random() - .5) * size * .3, vx: (Math.random() - .5) * 40, vy: (Math.random() - .5) * 40, life: 0, max: .5 + Math.random() * .3, size: 1.5 + Math.random() * 2.5 });
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]!; p.life += dt; if (p.life > p.max) { particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.life / p.max; g.fillStyle = `rgba(${accentRgb},${a * .85})`; g.beginPath(); g.arc(p.x, p.y, p.size * a + .5, 0, Math.PI * 2); g.fill();
        }
      } else if (kind === 'cometa') {
        if (fast) for (let i = 0; i < history.length; i++) { const a = i / history.length; g.fillStyle = `rgba(${accentRgb},${a * a * .34})`; g.beginPath(); g.arc(history[i]!.x, history[i]!.y, a * size * .17 * (.8 + tint * .15), 0, Math.PI * 2); g.fill(); }
      } else if (kind === 'ecos' && source) {
        if (fast && now - lastEcho > 52 / tint) { echoes.push({ x, y, size, at: now }); lastEcho = now; }
        for (let i = echoes.length - 1; i >= 0; i--) {
          const e = echoes[i]!, age = (now - e.at) / (300 + 160 * tint); if (age > 1) { echoes.splice(i, 1); continue; }
          g.globalAlpha = .3 * (1 - age); g.drawImage(source, e.x - e.size / 2, e.y - e.size / 2, e.size, e.size);
        }
        g.globalAlpha = 1;
      }
    },
    dispose() { canvas.remove(); },
  };
}
