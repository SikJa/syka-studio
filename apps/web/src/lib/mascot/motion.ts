/**
 * How the mascot moves between places: a spring with anticipation and a landing (resorte), a float
 * (planeo), a shrink-and-reappear (portal), a spiral (espiral) and a dash (rayo). Pure and stepped by
 * the caller, so nothing here runs while no journey does.
 */
import type { MascotMovement } from './types';

export type Point = { x: number; y: number };
export type MotionPose = { x: number; y: number; size: number; /** Along the direction of travel. */ stretch: number; angle: number; /** Landing and crouch, 0 to ~.3. */ squash: number; alpha: number; speed: number };

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = { sine: (u: number) => -(Math.cos(Math.PI * u) - 1) / 2, expo: (u: number) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)), cubic: (u: number) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2) };

type Path = (u: number, a: Point, b: Point, distance: number) => Point;
const perpendicular = (a: Point, b: Point, distance: number) => ({ nx: -(b.y - a.y) / (distance || 1), ny: (b.x - a.x) / (distance || 1) });

export class MascotMotion {
  x = 0; y = 0; size = 1;
  private vx = 0; private vy = 0; private sizeV = 0; private sizeTarget = 1;
  private tx = 0; private ty = 0;
  private squash = 0; private squashV = 0; private crouch = 0;
  private alpha = 1; private alphaTarget = 1;
  private path: { f: Path; from: Point; to: Point; distance: number; elapsed: number; duration: number } | null = null;
  private waiters: (() => void)[] = [];
  private anticipation = 0;
  private arrived = true;
  constructor(public movement: MascotMovement = 'resorte') {}

  /** Puts it somewhere at once, without travelling. */
  place(point: Point, size = this.size): void {
    this.x = this.tx = point.x; this.y = this.ty = point.y; this.vx = this.vy = 0; this.size = this.sizeTarget = size; this.sizeV = 0; this.path = null; this.arrived = true; this.settle();
  }

  /** Travels to `point`; resolves when it has landed. `stiff` makes the spring tighter, `anticipate` makes it crouch first. */
  moveTo(point: Point, size = this.size, opts: { stiff?: number; anticipate?: boolean } = {}): Promise<void> {
    const distance = Math.hypot(point.x - this.x, point.y - this.y);
    if (distance < 6) { this.sizeTarget = size; return Promise.resolve(); }
    this.sizeTarget = size; this.arrived = false;
    const done = new Promise<void>(resolve => this.waiters.push(resolve));
    const style = this.movement;
    if (style === 'portal') { this.path = null; this.alphaTarget = 0; this.sizeTarget = 0; this.portal = { to: point, size, stage: 0, elapsed: 0 }; return done; }
    if (style === 'planeo') this.startPath(point, clamp(650 + distance * 1.1, 800, 1500), (u, a, b, d) => { const e = ease.sine(u), { nx, ny } = perpendicular(a, b, d), sway = Math.sin(u * Math.PI) * Math.sin(u * Math.PI * 2) * 34; return { x: lerp(a.x, b.x, e) + nx * sway, y: lerp(a.y, b.y, e) + ny * sway - Math.sin(u * Math.PI) * 18 }; });
    else if (style === 'espiral') this.startPath(point, clamp(900 + distance, 1000, 1700), (u, a, b, d) => { const e = ease.cubic(u), { nx, ny } = perpendicular(a, b, d), r = Math.sin(u * Math.PI * 3) * (1 - u) * 90; return { x: lerp(a.x, b.x, e) + nx * r, y: lerp(a.y, b.y, e) + ny * r }; });
    else if (style === 'rayo') this.startPath(point, 260, (u, a, b) => ({ x: lerp(a.x, b.x, ease.expo(u)), y: lerp(a.y, b.y, ease.expo(u)) }));
    else { // resorte: crouch and pull back a little, then shoot to the target
      if (opts.anticipate !== false) { const d = distance || 1; this.vx -= (point.x - this.x) / d * 160; this.vy -= (point.y - this.y) / d * 160; this.crouch = 1; this.anticipation = .15; }
      this.tx = point.x; this.ty = point.y; this.stiff = opts.stiff ?? 1; this.path = null;
    }
    return done;
  }

  private stiff = 1;
  private portal: { to: Point; size: number; stage: 0 | 1; elapsed: number } | null = null;
  private startPath(to: Point, duration: number, f: Path) {
    const from = { x: this.x, y: this.y };
    this.path = { f, from, to, distance: Math.hypot(to.x - from.x, to.y - from.y), elapsed: 0, duration };
  }
  private settle() { const w = this.waiters; this.waiters = []; for (const f of w) f(); }
  private land() { this.arrived = true; this.squashV += 4.5; this.settle(); }

  /** Advances by `dt` seconds (call with steps no longer than ~1/60). */
  step(dt: number): void {
    if (this.portal) { this.stepPortal(dt); }
    else if (this.path) {
      const p = this.path; p.elapsed += dt * 1000; const u = Math.min(1, p.elapsed / p.duration), q = p.f(u, p.from, p.to, p.distance);
      this.vx = (q.x - this.x) / dt; this.vy = (q.y - this.y) / dt; this.x = q.x; this.y = q.y;
      if (u >= 1) { this.path = null; this.tx = p.to.x; this.ty = p.to.y; this.vx = this.vy = 0; this.land(); }
    } else if (!this.arrived || this.movement === 'resorte') {
      if (this.anticipation > 0) { this.anticipation -= dt; if (this.anticipation <= 0) this.crouch = 0; }
      const k = 95 * this.stiff, c = 2 * Math.sqrt(k) * .6;
      this.vx += (k * (this.tx - this.x) - c * this.vx) * dt; this.vy += (k * (this.ty - this.y) - c * this.vy) * dt; this.x += this.vx * dt; this.y += this.vy * dt;
      if (!this.arrived && this.anticipation <= 0 && Math.hypot(this.tx - this.x, this.ty - this.y) < 8 && Math.hypot(this.vx, this.vy) < 70) this.land();
    }
    this.sizeV += (130 * (this.sizeTarget - this.size) - 15 * this.sizeV) * dt; this.size += this.sizeV * dt;
    this.squashV += (230 * ((this.crouch ? .22 : 0) - this.squash) - 15 * this.squashV) * dt; this.squash += this.squashV * dt;
    this.alpha += (this.alphaTarget - this.alpha) * Math.min(1, dt * 14);
  }

  private stepPortal(dt: number) {
    const p = this.portal!; p.elapsed += dt;
    if (p.stage === 0 && p.elapsed > .24) { this.x = this.tx = p.to.x; this.y = this.ty = p.to.y; this.vx = this.vy = 0; p.stage = 1; p.elapsed = 0; this.sizeTarget = p.size; this.alphaTarget = 1; }
    else if (p.stage === 1 && p.elapsed > .36) { this.portal = null; this.land(); }
  }

  /** Where the mascot is drawn now, with the stretch along its path and the lean it should wear. */
  get pose(): MotionPose {
    const speed = Math.hypot(this.vx, this.vy), stretch = Math.min(.3, speed / 2600);
    return { x: this.x, y: this.y, size: Math.max(0, this.size), stretch, angle: speed > 40 ? Math.atan2(this.vy, this.vx) : 0, squash: this.squash, alpha: clamp(this.alpha, 0, 1), speed };
  }
  get moving(): boolean { return !this.arrived; }
}

/**
 * The way there and back. A place far to the right of where the mascot lives is reached by
 * leaving through the left edge and coming in through the right one; the way back is the mirror.
 */
export function routeTo(from: Point, to: Point, viewport: { width: number }, margin = 90): { via: Point[]; wraps: boolean } {
  const wraps = to.x - from.x > viewport.width * .45;
  return wraps ? { via: [{ x: -margin, y: from.y }, { x: viewport.width + margin, y: from.y }], wraps } : { via: [], wraps };
}
export function routeBack(from: Point, home: Point, viewport: { width: number }, margin = 90): Point[] {
  return home.x - from.x < -viewport.width * .45 ? [{ x: viewport.width + margin, y: from.y }, { x: -margin, y: home.y }] : [];
}
