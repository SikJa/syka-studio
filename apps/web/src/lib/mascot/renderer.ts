/**
 * Syka's mascot: the composing ribbon with a black body that follows its dots, and a
 * face made of continuous shapes that can be sampled into LED, pixel, ASCII, dither or
 * halftone dots. One instance per canvas; the caller owns the frame loop.
 *
 * The face's motion (looks, blinks, the thinking side, the hop of a happy face, the
 * thinking dots, the searching sweep, the listening equaliser, the X eyes, the zZ and
 * the nod of a sleeping head) follows Robot Heads' states (MIT, Fayaz Ahmed,
 * https://github.com/fayazara/robot-heads). Credits are in /CREDITS.md.
 */
import { drawSykaOrbBody } from './body';
import type { MascotEyeColor, MascotFaceStyle, MascotState, MascotHappy } from './types';

export type MascotAppearance = {
  style: MascotFaceStyle;
  /** Size of the dots in face units. At small sizes it grows by itself so the face still reads. */
  dot: number;
  eyeColor: MascotEyeColor;
  accent: string;
  dark: boolean;
  /** The happy face: pointed arcs and a cat mouth, an open smile, or soft eyes with blushing cheeks. */
  happy?: MascotHappy;
  /** The refined look: a calmer, simpler body at small sizes, a higher and bigger face, less idle fidgeting and effects in the accent's own colours. */
  refined?: boolean;
};
export const DEFAULT_APPEARANCE: MascotAppearance = { style: 'led-fino', dot: 1.1, eyeColor: 'accent', accent: '#008CFF', dark: true };

type Face = { lookX: number; lookY: number; blink: number; time: number; side: number; seed: number };
type Ctx = CanvasRenderingContext2D;

const COLS = 22, ROWS = 14, ST = 6, XT = 13, BT = 5;
const PITCH = 2.7, FX = 50 - COLS * PITCH / 2, FY = 47 - ROWS * PITCH / 2;
const RED = '#ff3b30', TAU = Math.PI * 2;
const DUR_FAST = 250, BLUR_SMALL = 4; // Transitions.dev: --duration-fast and --blur-small
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const mixHex = (a: string, b: string, t: number) => {
  const pa = /^#?([0-9a-f]{6})$/i.exec(a)?.[1], pb = /^#?([0-9a-f]{6})$/i.exec(b)?.[1]; if (!pa || !pb) return a;
  return '#' + [0, 2, 4].map(i => Math.round(parseInt(pa.slice(i, i + 2), 16) * (1 - t) + parseInt(pb.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
};
const equaliser = (n: number) => .5 + .25 * Math.sin(n * 1.7) + .15 * Math.sin(n * 3.1 + 1.3) + .1 * Math.sin(n * 5.3 + 4.1);
const gx = (c: number) => FX + c * PITCH, gy = (r: number) => FY + r * PITCH;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const MOUTHS_BY_STATE: Partial<Record<MascotState, 'gato' | 'mini' | 'neutra' | 'triste'>> = {
  happy: 'gato', usage: 'triste', logo: 'mini', track: 'neutra', captions: 'neutra', review: 'neutra', reference: 'mini',
};

/** The accent, brightened (dark theme) or darkened (light) keeping its hue and colour until the eyes stand out from the body. */
export function legibleAccent(hex: string, dark: boolean): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim()); if (!m) return hex;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(m[1]!.slice(i, i + 2), 16) / 255) as [number, number, number];
  const luminance = (c: number[]) => .2126 * c[0]! + .7152 * c[1]! + .0722 * c[2]!;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0, l = (max + min) / 2, sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const rgbAt = (light: number, s: number) => { const a = s * Math.min(light, 1 - light), f = (n: number) => { const k = (n + h * 2) % 12; return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
  let rgb = [r, g, b];
  if (sat > .15) sat = Math.max(sat, .75);
  for (let i = 0; i < 30 && (dark ? luminance(rgb) < .4 : luminance(rgb) > .45); i++) { l = clamp(l + (dark ? .03 : -.03), .08, .85); rgb = rgbAt(l, sat); }
  // Fully desaturated accents (grey, white) are left as they are; only their lightness moves.
  return '#' + rgb.map(c => Math.round(clamp(c, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
}

export type MascotRenderer = ReturnType<typeof createMascotRenderer>;

export function createMascotRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let S = canvas.width, H = 96;
  let hull!: HTMLCanvasElement, blob!: HTMLCanvasElement, hctx!: Ctx, bctx!: Ctx, layer!: HTMLCanvasElement, lctx!: Ctx;
  let ribbonCv!: HTMLCanvasElement, rctx!: Ctx, bodyCv!: HTMLCanvasElement, dctx!: Ctx, blobImg!: ImageData;
  let rowMin!: Int16Array, rowMax!: Int16Array, colMin!: Int16Array, colMax!: Int16Array;
  let faceCv!: HTMLCanvasElement, prevCv!: HTMLCanvasElement, fctx!: Ctx, pctx!: Ctx;
  const mask = document.createElement('canvas'), maskCtx = mask.getContext('2d', { willReadFrequently: true })!;
  const make = (w: number, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let bodyAt = -1, bodyFrame = 0, bodyDirty = true, coreSmall = false, refinedBody = false, faceKey = '', lastPose = '';
  const build = () => {
    S = canvas.width; H = clamp(Math.round(S / 16) * 8, 96, 160); bodyAt = -1; faceKey = ''; lastPose = '';
    hull = make(H); blob = make(H); hctx = hull.getContext('2d', { willReadFrequently: true })!; bctx = blob.getContext('2d')!;
    ribbonCv = make(S); rctx = ribbonCv.getContext('2d')!; bodyCv = make(S); dctx = bodyCv.getContext('2d')!; blobImg = bctx.createImageData(H, H);
    rowMin = new Int16Array(H); rowMax = new Int16Array(H); colMin = new Int16Array(H); colMax = new Int16Array(H);
    layer = make(S); lctx = layer.getContext('2d')!; faceCv = make(S); prevCv = make(S); fctx = faceCv.getContext('2d')!; pctx = prevCv.getContext('2d')!;
  };
  build();

  // ---------- Options ----------
  const opts: MascotAppearance & { reduced: boolean; thr: number; blur: number; smooth: number } = { ...DEFAULT_APPEARANCE, reduced: false, thr: .02, blur: 2, smooth: 2 };
  let maskMode = false, forceColor: string | null = null, dispPx = 150, transAt = -1e9;
  let shown = legibleAccent(opts.accent, opts.dark);
  const accentA = (a: number) => { const h = shown; return `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`; };
  const ink = () => forceColor ?? (maskMode ? '#fff' : opts.eyeColor === 'accent' ? shown : opts.dark ? '#f4f6f8' : '#15171b');
  const BG = () => (opts.dark ? '#000' : '#fff');
  const snap = () => { pctx.clearRect(0, 0, S, S); pctx.drawImage(faceCv, 0, 0); transAt = performance.now(); };

  // ---------- Life: looks, blinks, hops, head tilt ----------
  const rnd = (() => { let a = 0x9e3779b9; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
  const life = { state: 'idle' as MascotState, time: 0, since: 0, nextLook: 0, lookX: 0, lookY: 0, nextBlink: 1.2, blinkAge: -1, blink: 0, side: 1, nextSide: 3, nextHop: 4, hopAge: -1, hopH: 0, ox: 0, oy: 0, rot: 0, hop: 0, sx: 0, sy: 0 };
  let pointer: { x: number; y: number } | null = null;
  function setState(s: MascotState) {
    if (s === life.state) return;
    snap(); life.state = s; life.since = 0; life.nextLook = 0;
    life.nextHop = life.time + (s === 'happy' ? .2 : 3 + rnd() * 4);
    if (s === 'happy') { life.hopAge = 0; life.hopH = .22; }
    if (s === 'surprised' || s === 'notify') { life.hopAge = 0; life.hopH = .2; }
  }
  function stepLife(dt: number) {
    const L = life; L.time += dt; L.since += dt;
    if (L.time > L.nextLook) { const yaw = (rnd() - .5) * .75; L.lookX = clamp(Math.round(yaw * 5), -2, 2); L.lookY = rnd() < .3 ? -1 : rnd() < .2 ? 1 : 0; L.nextLook = L.time + (opts.refined ? 3 + rnd() * 4 : 1.4 + rnd() * 2.6); }
    if (L.state === 'thinking' && L.time > L.nextSide) { L.side = -L.side; L.nextSide = L.time + 3 + rnd() * 2; }
    if (L.time > L.nextBlink) { L.blinkAge = 0; L.nextBlink = L.time + (opts.refined ? 3.5 + rnd() * 4 : 2.2 + rnd() * 3.5); if (!opts.refined && rnd() < .2) L.nextBlink = L.time + .35; }
    L.blink = 0; if (L.blinkAge >= 0) { L.blinkAge += dt; L.blink = Math.sin(clamp(L.blinkAge / .17, 0, 1) * Math.PI); if (L.blinkAge > .17) L.blinkAge = -1; }
    if (L.state === 'sleeping') L.blink = 0;
    if (pointer && (L.state === 'idle' || L.state === 'listening' || L.state === 'happy')) { L.lookX = clamp(pointer.x * 2.4, -2.4, 2.4); L.lookY = clamp(pointer.y * 1.4, -1.4, 1.4); }
    const s = L.state, t = L.time; let rollT = 0, oyT = 0, oxT = 0;
    if (s === 'thinking') rollT = -.13 * L.side; else if (s === 'listening') rollT = .17; else if (s === 'sleeping') { rollT = .13; oyT = 3 + Math.sin(t * 1.15) * .6; }
    else if (s === 'searching') oxT = Math.sin(t * 1.6) * 3; else if (s === 'usage') oyT = 2.2; else if (s === 'happy') rollT = Math.sin(t * 4.4) * .12; else if (s === 'idle') rollT = -L.lookX * .02;
    if (s === 'angry') oxT = Math.sin(t * 28) * .5; else if (s === 'furious') oxT = Math.sin(t * 34) * 1.3; else if (s === 'confused') rollT = Math.sin(t * 2) * .1; else if (s === 'waiting') rollT = Math.sin(t * .9) * .08;
    else if (s === 'impatient') rollT = Math.sin(t * 3.2) * .05; else if (s === 'audio') { rollT = Math.sin(t * 5) * .06; oyT = -Math.abs(Math.sin(t * 5)) * 1.2; } else if (s === 'review') oxT = Math.sin(t * 1.4) * 1.5;
    if (s === 'error') { const e = (t % 2.4) / .7; oxT = e < 1 ? Math.sin(e * Math.PI * 7) * 2.4 * (1 - e) : 0; }
    const k = 1 - Math.exp(-dt * 9); L.rot += (rollT - L.rot) * k; L.oy += (oyT - L.oy) * k; L.ox += (oxT - L.ox) * (s === 'error' || s === 'angry' || s === 'furious' ? 1 : k);
    if (L.time > L.nextHop && (s === 'idle' || s === 'happy')) { L.hopAge = 0; L.hopH = s === 'happy' ? .17 : .15 + rnd() * .07; L.nextHop = L.time + (s === 'happy' ? 1.05 + rnd() * .4 : opts.refined ? 16 + rnd() * 12 : 7 + rnd() * 7); }
    let hop = 0; if (L.hopAge >= 0) { L.hopAge += dt; const p = L.hopAge / (.42 + L.hopH * .45); if (p >= 1) L.hopAge = -1; else hop = 4 * L.hopH * 20 * p * (1 - p); }
    L.hop = hop;
    const ks = 1 - Math.exp(-dt * 10); L.sx += (L.lookX - L.sx) * ks; L.sy += (L.lookY - L.sy) * ks;
  }

  // ---------- Shapes (continuous; the dot styles sample them) ----------
  function halo(g: Ctx, fn: () => void) { if (maskMode) return; g.save(); g.shadowColor = BG(); g.shadowBlur = 6; g.fillStyle = BG(); g.strokeStyle = BG(); fn(); g.restore(); }
  function shape(g: Ctx, x: number, y: number, w: number, h: number, alpha: number) {
    if (maskMode) { g.save(); g.globalAlpha = alpha; g.fillStyle = ink(); g.beginPath(); g.roundRect(x, y, w, h, Math.min(w, h) / 2); g.fill(); g.restore(); return; }
    const r = Math.min(w, h) / 2, rr = () => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    halo(g, () => { g.globalAlpha = alpha; rr(); g.fill(); });
    g.save(); g.globalAlpha = alpha; g.fillStyle = ink(); rr(); g.fill(); g.restore();
  }
  function stroke(g: Ctx, alpha: number, lw: number, path: () => void) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (maskMode) { g.save(); g.globalAlpha = alpha; g.strokeStyle = ink(); g.lineWidth = lw; g.beginPath(); path(); g.stroke(); g.restore(); return; }
    halo(g, () => { g.globalAlpha = alpha; g.lineWidth = lw + 1; g.beginPath(); path(); g.stroke(); });
    g.save(); g.globalAlpha = alpha; g.strokeStyle = ink(); g.lineWidth = lw; g.beginPath(); path(); g.stroke(); g.restore();
  }
  function eyesV(g: Ctx, f: Face, sx: number, sy: number, s = 4, o = 0, ax = 0, ay = 0) {
    const l = Math.max(1, s - (s - 1) * f.blink), w = 2.7, top = BT + (4 - s) / 2 + sy + ay + o + (s - l) / 2;
    for (const c of [ST, XT]) shape(g, gx(c + (3 - w) / 2 + sx + ax), gy(top), w * PITCH, l * PITCH, 1);
  }
  type EyeOpts = { w?: number; h?: number; wR?: number; hR?: number; tilt?: number; tiltR?: number; dx?: number; dy?: number; lid?: number; slant?: number; bk?: number };
  function eyePair(g: Ctx, f: Face, sx: number, sy: number, o: EyeOpts = {}) {
    [ST + 1.5, XT + 1.5].forEach((c0, i) => {
      const w = (i ? o.wR : undefined) ?? o.w ?? 2.7, h0 = (i ? o.hR : undefined) ?? o.h ?? 4, h = Math.max(.5, h0 * (1 - f.blink * (o.bk ?? .88)));
      const tilt = i ? (o.tiltR ?? -(o.tilt ?? 0)) : (o.tilt ?? 0);
      g.save(); g.translate(gx(c0 + sx + (o.dx ?? 0)), gy(BT + 2 + sy + (o.dy ?? 0))); g.rotate(tilt);
      if (o.slant) { const inner = i ? -1 : 1, top = -h * PITCH / 2 + (o.lid ?? 0) * h * PITCH, wP = w * PITCH + 2, sl = o.slant; g.beginPath(); g.moveTo(-wP, top - sl * inner * wP); g.lineTo(wP, top + sl * inner * wP); g.lineTo(wP, h * PITCH); g.lineTo(-wP, h * PITCH); g.closePath(); g.clip(); }
      else if (o.lid) { g.beginPath(); g.rect(-w * PITCH, -h * PITCH / 2 + o.lid * h * PITCH, 2 * w * PITCH, 2 * h * PITCH); g.clip(); }
      shape(g, -w * PITCH / 2, -h * PITCH / 2, w * PITCH, h * PITCH, 1); g.restore();
    });
  }
  const happyEyes = (g: Ctx, b: number, q = 0) => {
    // Round, open arcs (the eyes of a smile), thick with round ends. The "mejillas" face adds blushing cheeks under them.
    for (const cx of [ST + 1.5, XT + 1.5]) stroke(g, 1, PITCH * .95, () => { g.arc(gx(cx + q), gy(BT + 3.3 + b), 2.5 * PITCH, Math.PI * 1.1, Math.PI * 1.9); });
    if ((opts.happy ?? 'mejillas') === 'mejillas') {
      const keep = forceColor; forceColor = maskMode ? '#ff0000' : '#ff6b8a';
      for (const cx of [ST - .4, XT + 3.4]) shape(g, gx(cx + q), gy(BT + 4.6 + b), PITCH * 1.9, PITCH * .85, .5);
      forceColor = keep;
    }
  };
  const qmark = (g: Ctx, x: number, y: number, r: number) => {
    stroke(g, .95, PITCH * .8, () => { g.arc(x, y, r, -Math.PI * .95, Math.PI * .45); g.lineTo(x + r * .1, y + r * 1.5); });
    shape(g, x + r * .1 - PITCH * .4, y + r * 2.15, PITCH * .8, PITCH * .8, .95);
  };
  const noteIcon = (g: Ctx, x: number, y: number, a: number) => {
    shape(g, x - PITCH * .9, y, PITCH * 1.8, PITCH * 1.3, a);
    stroke(g, a, PITCH * .45, () => { g.moveTo(x + PITCH * .8, y + PITCH * .6); g.lineTo(x + PITCH * .8, y - PITCH * 2.6); g.quadraticCurveTo(x + PITCH * 2.4, y - PITCH * 2.2, x + PITCH * 1.8, y - PITCH * .6); });
  };

  // Emotions and project tasks. Returns true when the animation brought its own mouth.
  function paintNew(g: Ctx, f: Face, sx: number, sy: number): boolean {
    const red = life.state === 'angry' || life.state === 'furious';
    if (red) forceColor = maskMode ? '#ff0000' : RED;
    try { return paintNew0(g, f, sx, sy); } finally { if (red) forceColor = null; }
  }
  function paintNew0(g: Ctx, f: Face, sx: number, sy: number): boolean {
    const s = life.state, t = f.time; let mouth = false;
    const puff = (cx: number, k: number, big = 1) => { const p = (((t * 1.3 + k) % 1) + 1) % 1; stroke(g, Math.sin(p * Math.PI) * .85, PITCH * .5 * big, () => { for (let j = 0; j <= 6; j++) { const y = gy(3.6 - j * .5 - p * 1.2), x = gx(cx) + Math.sin(j * 1.6 + t * 6) * PITCH * .45; if (j) g.lineTo(x, y); else g.moveTo(x, y); } }); };
    const pop = (period: number) => { const q = (t % period) / .45; return q >= 1 ? 1 : 1 + Math.sin(q * Math.PI * 2.4) * .28 * (1 - q) - (1 - q) * .55; };
    const teeth = (n: number) => { stroke(g, .95, PITCH * .7, () => { for (let i = 0; i <= n; i++) { const x = gx(7.2 + i * (7.6 / n)), y = gy(i % 2 ? 12.3 : 13.5); if (i) g.lineTo(x, y); else g.moveTo(x, y); } }); mouth = true; };
    const tight = () => { stroke(g, .95, PITCH * .9, () => { g.moveTo(gx(8), gy(13.8)); g.lineTo(gx(8.9), gy(13)); g.lineTo(gx(13.1), gy(13)); g.lineTo(gx(14), gy(13.8)); }); mouth = true; };
    if (s === 'angry') { eyePair(g, f, sx, sy, { w: 3, h: 4.2, lid: .12, slant: .8, dy: .4 }); puff(3.5, 0); puff(18.5, .5); tight(); }
    else if (s === 'furious') { eyePair(g, f, sx, sy, { w: 3.1, h: 4, lid: .22, slant: 1.25, dy: .5 }); puff(2.5, 0, 1.2); puff(19, .4, 1.2); puff(5, .7); teeth(8); }
    else if (s === 'confused') {
      eyePair(g, f, sx, sy, { h: 4, hR: 2.8, wR: 3.3, tiltR: .18 }); qmark(g, gx(19.2), gy(2.4), PITCH * 1.5);
      stroke(g, .9, PITCH * .8, () => { for (let i = 0; i <= 14; i++) { const x = gx(7.5 + i * .4), y = gy(13) + Math.sin(i * .9 + t * 3) * PITCH * .6; if (i) g.lineTo(x, y); else g.moveTo(x, y); } }); mouth = true;
    } else if (s === 'waiting') {
      eyePair(g, f, sx, sy, { h: 3.6, dx: -1.3, dy: 1, bk: .6 });
      for (let i = 0; i < 3; i++) { const a = .3 + .7 * Math.max(0, Math.sin(t * 4 - i * .9)), r = PITCH * .62; shape(g, gx(9.2 + i * 1.8) - r, gy(12.9) - r, r * 2, r * 2, a); }
      mouth = true;
    } else if (s === 'impatient') {
      eyePair(g, f, sx, sy, { lid: .38, dx: Math.sin(t * 1.6) * 1.6, bk: .5 });
      stroke(g, .9, PITCH * .5, () => { g.arc(gx(19.5), gy(2.7), PITCH * 1.9, 0, TAU); }); stroke(g, .9, PITCH * .5, () => { g.moveTo(gx(19.5), gy(2.7)); g.lineTo(gx(19.5) + Math.sin(t * 4) * PITCH * 1.5, gy(2.7) - Math.cos(t * 4) * PITCH * 1.5); });
      stroke(g, .9, PITCH * .8, () => { g.moveTo(gx(8.3), gy(13)); g.lineTo(gx(13.7), gy(13.2)); }); mouth = true;
    } else if (s === 'surprised') {
      eyePair(g, f, sx, sy, { w: 3.5, h: 3.8, bk: .7 });
      { const open = 1 + .12 * Math.sin(t * 9); stroke(g, .95, PITCH * 1, () => { g.ellipse(gx(11 + sx * .5), gy(12.6), 1.9 * PITCH, 2.4 * PITCH * open, 0, 0, TAU); }); } mouth = true;
    } else if (s === 'notify') {
      eyePair(g, f, sx, sy, { w: 2.9, h: 4.4, dx: 1, dy: -.6 });
      const sc = Math.max(.05, pop(3.2));
      g.save(); g.translate(gx(19.5), gy(2.6)); g.rotate(Math.sin(t * 16) * .3 * ((t % 3.2) < 1.4 ? 1 : .15)); g.scale(sc, sc);
      stroke(g, .95, PITCH * .6, () => { g.moveTo(-PITCH * 1.7, PITCH * 1.2); g.quadraticCurveTo(-PITCH * 1.7, -PITCH * 1.8, 0, -PITCH * 1.8); g.quadraticCurveTo(PITCH * 1.7, -PITCH * 1.8, PITCH * 1.7, PITCH * 1.2); g.closePath(); });
      shape(g, -PITCH * .5, PITCH * 1.6, PITCH, PITCH * .8, .95); g.restore();
      stroke(g, .95, PITCH * .8, () => { g.ellipse(gx(11), gy(12.8), .9 * PITCH, 1.1 * PITCH, 0, 0, TAU); }); mouth = true;
    } else if (s === 'audio') {
      happyEyes(g, -Math.abs(Math.sin(t * 7)) * .5, sx * .3);
      for (let i = 0; i < 2; i++) { const p = (((t * .9 + i * .5) % 1) + 1) % 1; noteIcon(g, gx(18 + i * 2 + p * 1.5), gy(7 - p * 5.5), Math.sin(p * Math.PI) * .95); }
      stroke(g, .95, PITCH * .8, () => { g.moveTo(gx(8), gy(12.4)); g.quadraticCurveTo(gx(11), gy(14.6), gx(14), gy(12.4)); }); mouth = true;
    } else if (s === 'logo') {
      eyePair(g, f, sx, sy, { w: 3, h: 3.2, dx: Math.sin(t * 1.4) * .6 });
      const q = (t % 3.4) / 3.4, off = q < .25 ? -Math.pow(1 - q / .25, 2) * 6 * PITCH : 0, al = q < .85 ? 1 : 1 - (q - .85) / .15, ix = gx(19.3), iy = gy(2.3) + off, W = 3 * PITCH, Hh = 2.4 * PITCH;
      stroke(g, al, PITCH * .8, () => { g.roundRect(ix - W, iy - Hh, 2 * W, 2 * Hh, PITCH * .9); });
      stroke(g, al, PITCH * .75, () => { g.moveTo(ix - W * .75, iy + Hh * .65); g.lineTo(ix - W * .2, iy - Hh * .05); g.lineTo(ix + W * .2, iy + Hh * .4); g.lineTo(ix + W * .45, iy + Hh * .05); g.lineTo(ix + W * .75, iy + Hh * .65); });
      shape(g, ix + W * .22, iy - Hh * .66, PITCH * 1.25, PITCH * 1.25, al);
    } else if (s === 'track') {
      eyePair(g, f, sx, sy, { h: 2.6, dy: .9, dx: Math.sin(t * 1.2) });
      const ph = (t * 2.6) % 16;
      for (const [r, len] of [[11.4, 12], [12.9, 8]] as const) shape(g, gx(3), gy(r), len * PITCH, PITCH * .8, .75);
      shape(g, gx(3 + Math.min(ph, 10)), gy(11.4), PITCH * 3, PITCH * .8, .95);
      stroke(g, .95, PITCH * .45, () => { g.moveTo(gx(3 + ph), gy(10.6)); g.lineTo(gx(3 + ph), gy(14.2)); });
    } else if (s === 'captions') {
      eyePair(g, f, sx, sy, { h: 3, dx: ((t * 1.4) % 1) * 2.4 - 1.2, dy: .3 });
      const prog = (t * 2.4) % 4;
      [10.8, 12.1, 13.4].forEach((r, i) => { const w = Math.max(0, Math.min(1, prog - i)) * (11 - i * 2); if (w > .2) shape(g, gx(5.5), gy(r), w * PITCH, PITCH * .7, .9); });
      if (Math.sin(t * 8) > 0) shape(g, gx(5.5 + Math.min(11, Math.max(0, (prog % 1) * 10))), gy(10.6 + Math.min(2, Math.floor(prog)) * 1.3), PITCH * .45, PITCH * 1.1, .95);
    } else if (s === 'review') {
      eyePair(g, f, sx, sy, { h: 3, bk: .7, dx: 1.2 });
      const rx = gx(18.8 + Math.sin(t * 1.4) * .8), ry = gy(8 + Math.cos(t * 1.1) * .9), rr = 3.1 * PITCH;
      stroke(g, .95, PITCH * .7, () => { g.arc(rx, ry, rr, 0, TAU); }); stroke(g, .95, PITCH * .9, () => { g.moveTo(rx + rr * .72, ry + rr * .72); g.lineTo(rx + rr * 1.35, ry + rr * 1.35); });
    } else if (s === 'reference') {
      eyePair(g, f, sx, sy, { h: 3.8, dx: 1.4, dy: -.3 });
      const pl = 1 + Math.sin(t * 4) * .08;
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) stroke(g, .95, PITCH * .5, () => { const cx = gx(19.2) + dx * 2.6 * PITCH * pl, cy = gy(3) + dy * 2.2 * PITCH * pl; g.moveTo(cx, cy - dy * 1.3 * PITCH); g.lineTo(cx, cy); g.lineTo(cx - dx * 1.3 * PITCH, cy); });
    } else return false;
    return mouth;
  }

  function paintVector(g: Ctx, f: Face, sx: number, sy: number) {
    const state = life.state, t = f.time;
    let mouthDone = false;
    if (state === 'idle') eyesV(g, f, sx, sy);
    else if (state === 'thinking') {
      eyesV(g, f, sx, sy, 3, 0, f.side * 1.4, -1.2);
      // Just the eyes glancing up and aside, switching sides now and then: dots over the face read as a circle passing across it.
    } else if (state === 'searching') {
      eyesV(g, f, sx, sy);
      const o = (Math.sin(t * 1.6 + .4) * .5 + .5) * (COLS - 1), dir = Math.cos(t * 1.6 + .4) > 0 ? -1 : 1, x0 = gx(o + .5), x1 = gx(o + .5 + dir * 5), gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, opts.eyeColor === 'accent' ? accentA(.5) : 'rgba(244,246,248,.5)'); gr.addColorStop(1, accentA(0));
      g.save(); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), gy(0), Math.abs(x1 - x0), ROWS * PITCH); g.restore();
    } else if (state === 'listening') {
      eyesV(g, f, sx, sy, 4, -1);
      for (let i = 0; i < 12; i++) { const e = 1 - Math.abs(i - 5.5) / 7, o = equaliser(t * 7 + i * 1.9 + f.seed * 10) * e, h = Math.max(1, o * 4) * PITCH; shape(g, gx(5 + i) + PITCH * .15, gy(13) - h, PITCH * .7, h, .85); }
    } else if (state === 'happy') happyEyes(g, Math.max(0, Math.sin(t * 5.6)) * -1);
    else if (state === 'error') {
      const a = Math.sin(t * 7) > -.6 ? 1 : .55; forceColor = maskMode ? '#ff0000' : RED;
      for (const cx of [ST + 1.5, XT + 1.5]) stroke(g, a, PITCH * .85, () => { g.moveTo(gx(cx - 1.9), gy(4.6)); g.lineTo(gx(cx + 1.9), gy(8.4)); g.moveTo(gx(cx + 1.9), gy(4.6)); g.lineTo(gx(cx - 1.9), gy(8.4)); });
      stroke(g, .8, PITCH * .6, () => { for (let i = 0; i < 9; i++) { const x = gx(7 + i), y = gy(i % 2 ? 11.4 : 12.4); if (i) g.lineTo(x, y); else g.moveTo(x, y); } }); mouthDone = true;
      forceColor = null;
    } else if (state === 'sleeping') {
      // Closed eyes as thick arcs that read at any size, and Zs that stay inside the face.
      for (const cx of [ST, XT]) stroke(g, 1, PITCH * 1.05, () => { g.moveTo(gx(cx - .1), gy(7.4)); g.quadraticCurveTo(gx(cx + 1.6), gy(9.6), gx(cx + 3.3), gy(7.4)); });
      for (const [s0, big] of [[0, true], [1.1, false]] as const) {
        const o = (t + s0) / 2.2 % 1, a = Math.sin(o * Math.PI), zx = gx(17.6 + o * 1.4), zy = gy(7 - o * 4.2), z = PITCH * (big ? 2.2 : 1.6);
        stroke(g, a, PITCH * (big ? 1.25 : 1), () => { g.moveTo(zx - z, zy - z); g.lineTo(zx + z, zy - z); g.lineTo(zx - z, zy + z); g.lineTo(zx + z, zy + z); });
      }
    } else if (state === 'usage') {
      eyesV(g, f, sx, sy, 2, 0, 0, 1);
      forceColor = maskMode ? '#ff0000' : RED; // the empty battery is always red
      stroke(g, .95, PITCH * .5, () => { g.roundRect(gx(15), gy(1), 6 * PITCH, 4 * PITCH, PITCH * .8); });
      stroke(g, .95, PITCH * .7, () => { g.moveTo(gx(21.4), gy(2.2)); g.lineTo(gx(21.4), gy(3.8)); });
      if (Math.sin(t * 4) > 0) shape(g, gx(16.1), gy(1.8), PITCH * .9, 2.4 * PITCH, .95);
      forceColor = null;
    } else if (paintNew(g, f, sx, sy)) mouthDone = true;
    // The mouth belongs to the animation: happy purrs, sad droops, listening has none (the equaliser is its mouth).
    const happyMouth = { arcos: 'gato', sonrisa: 'abierta', mejillas: 'gato' } as const;
    const m = life.state === 'happy' ? happyMouth[opts.happy ?? 'mejillas'] : MOUTHS_BY_STATE[life.state]; if (mouthDone || !m) return;
    const cxm = gx(11 + sx * .5), cym = gy(12.8), lw = PITCH * .85;
    if (m === 'gato') { const k = life.state === 'happy' ? 1 + .22 * Math.abs(Math.sin(t * 5.6)) : 1; stroke(g, .95, lw, () => { g.moveTo(cxm - 3.6 * PITCH, cym - .5 * PITCH); g.quadraticCurveTo(cxm - 2.5 * PITCH, cym + 2.1 * PITCH * k, cxm, cym + .1 * PITCH); g.quadraticCurveTo(cxm + 2.5 * PITCH, cym + 2.1 * PITCH * k, cxm + 3.6 * PITCH, cym - .5 * PITCH); }); }
    else if (m === 'abierta') { const k = 1 + .18 * Math.abs(Math.sin(t * 5.6)); stroke(g, .95, PITCH * 1.5, () => { g.moveTo(cxm - 1.9 * PITCH, cym - .1 * PITCH); g.quadraticCurveTo(cxm, cym + 2.4 * PITCH * k, cxm + 1.9 * PITCH, cym - .1 * PITCH); }); }
    else if (m === 'mini') stroke(g, .95, lw, () => { g.moveTo(cxm - 2.2 * PITCH, cym - .2 * PITCH); g.quadraticCurveTo(cxm, cym + 1.8 * PITCH, cxm + 2.2 * PITCH, cym - .2 * PITCH); });
    else if (m === 'triste') stroke(g, .95, lw, () => { g.moveTo(cxm - 3.6 * PITCH, cym + 1 * PITCH); g.quadraticCurveTo(cxm, cym - 1.8 * PITCH, cxm + 3.6 * PITCH, cym + 1 * PITCH); });
    else shape(g, cxm - 3 * PITCH, cym - .45 * PITCH, 6 * PITCH, PITCH * .9, .95);
  }

  // The smooth drawing is sampled into a grid; the eyes stay capsules, the dots just fill them.
  function paintPixels(g: Ctx, f: Face, sx: number, sy: number) {
    const p = Math.max(opts.dot, Math.min(4.5, 170 / dispPx)), MT = 6 * PITCH, MR = 3 * PITCH, MY = FY - MT, w = COLS * PITCH + MR, h = ROWS * PITCH + MT, mw = Math.ceil(w / p), mh = Math.ceil(h / p);
    if (mask.width !== mw || mask.height !== mh) { mask.width = mw; mask.height = mh; }
    maskCtx.setTransform(1, 0, 0, 1, 0, 0); maskCtx.clearRect(0, 0, mw, mh); maskCtx.setTransform(1 / p, 0, 0, 1 / p, -FX / p, -MY / p);
    maskMode = true; try { paintVector(maskCtx, f, sx, sy); } finally { maskMode = false; }
    const px = maskCtx.getImageData(0, 0, mw, mh).data, c = ink(), st = opts.style;
    g.save(); g.fillStyle = BG();
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) if ((px[(y * mw + x) * 4 + 3] ?? 0) > 12) { g.beginPath(); g.roundRect(FX + x * p - 1, MY + y * p - 1, p + 2, p + 2, 1.8); g.fill(); }
    g.restore();
    const cov = new Float32Array(mw * mh); for (let i = 0; i < cov.length; i++) cov[i] = (px[i * 4 + 3] ?? 0) / 255;
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= mw || y >= mh ? 0 : cov[y * mw + x] ?? 0);
    const isRed = (i: number) => (px[i * 4] ?? 0) > 200 && (px[i * 4 + 1] ?? 255) < 110;
    if (st === 'dither') {
      g.save();
      for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
        const v = (at(x, y) * 4 + at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1)) / 8, shade = .55 + .45 * (1 - y / mh);
        if (v * shade > ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + .5) / 16 + .02) { g.fillStyle = isRed(y * mw + x) ? RED : c; g.fillRect(FX + x * p, MY + y * p, p + .05, p + .05); }
      }
      g.restore(); return;
    }
    const glow = st === 'led-redondo' && dispPx >= 64;
    g.save(); g.fillStyle = c;
    if (st === 'ascii') { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${p * 1.3}px "Cascadia Mono",Consolas,monospace`; }
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      const v = cov[y * mw + x] ?? 0; if (v < .08) continue;
      const cx = FX + (x + .5) * p, cy = MY + (y + .5) * p, red = isRed(y * mw + x); g.globalAlpha = Math.min(1, v * 1.15); g.fillStyle = red ? RED : c;
      if (st === 'pixelada') g.fillRect(cx - p / 2, cy - p / 2, p + .05, p + .05);
      else if (st === 'ascii') g.fillText(v > .75 ? '#' : v > .4 ? '+' : ':', cx, cy + .3);
      else if (st === 'halftone') { g.beginPath(); g.arc(cx, cy, p * .56 * Math.sqrt(Math.min(1, v)), 0, TAU); g.fill(); }
      else {
        // A glow per dot is the costliest thing the face does: only the round LEDs get one, and only when they are big enough to show it.
        if (glow) { const keep = g.globalAlpha; g.globalAlpha = keep * .2; g.beginPath(); g.arc(cx, cy, p * .85, 0, TAU); g.fill(); g.globalAlpha = keep; }
        g.beginPath(); g.arc(cx, cy, p * .42, 0, TAU); g.fill();
      }
    }
    g.restore();
  }

  // ---------- Body: the ribbon, with black only inside its dots ----------
  const ribbonAt = (g: Ctx, px: number, t: number) => { g.save(); g.scale(px / 100, px / 100); g.translate(50, 50); g.scale(1.3, 1.3); g.translate(-50, -42); drawSykaOrbBody(g, 100, t, opts.dark); g.restore(); };
  /**
   * The body changes slowly, so it is painted at 10 fps and only every third body frame measures the
   * ribbon's outline (a small image, no filters). Faces, gazes and hops still run at the caller's pace.
   */
  const bodyStep = () => (dispPx < 70 ? 1 / 6 : 1 / 10);
  function rebuildHull() {
    hctx.setTransform(1, 0, 0, 1, 0, 0); hctx.clearRect(0, 0, H, H); hctx.drawImage(ribbonCv, 0, 0, H, H);
    const d = hctx.getImageData(0, 0, H, H).data, out = blobImg.data, fill = opts.dark ? 0 : 255, edge = Math.round(opts.thr * 255);
    rowMin.fill(H); rowMax.fill(-1); colMin.fill(H); colMax.fill(-1);
    for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) if ((d[(y * H + x) * 4 + 3] ?? 0) > edge) { if (x < rowMin[y]!) rowMin[y] = x; if (x > rowMax[y]!) rowMax[y] = x; if (y < colMin[x]!) colMin[x] = y; if (y > colMax[x]!) colMax[x] = y; }
    for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) { const i = (y * H + x) * 4, inside = x >= rowMin[y]! && x <= rowMax[y]! && y >= colMin[x]! && y <= colMax[x]!; out[i] = out[i + 1] = out[i + 2] = fill; out[i + 3] = inside ? 255 : 0; }
    bctx.putImageData(blobImg, 0, 0);
  }
  function paintBody(t: number): boolean {
    const small = dispPx < 70;
    if (small !== coreSmall) { coreSmall = small; bodyDirty = true; }
    if (!!opts.refined !== refinedBody) { refinedBody = !!opts.refined; bodyDirty = true; }
    // Refined and small: a dark core inside the ribbon's own ring (the Syka orb), without measuring the ribbon's outline.
    // Three paints a second read as a 2 fps stutter (Sikora, 2026-11-07); this path reads no pixels, so 12 a second is cheap.
    if (opts.refined && dispPx < 110) {
      if (!bodyDirty && bodyAt >= 0 && Math.abs(t - bodyAt) < 1 / 12) return false;
      rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.clearRect(0, 0, S, S); ribbonAt(rctx, S, t);
      dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, S, S);
      dctx.fillStyle = BG(); dctx.beginPath(); dctx.arc(S * .5, S * .5, S * .37, 0, TAU); dctx.fill();
      dctx.drawImage(ribbonCv, 0, 0);
      bodyAt = t; bodyDirty = false; return true;
    }
    if (!bodyDirty && bodyAt >= 0 && Math.abs(t - bodyAt) < bodyStep()) return false;
    rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.clearRect(0, 0, S, S); ribbonAt(rctx, S, t);
    if (bodyDirty || bodyFrame++ % 3 === 0) rebuildHull();
    dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, S, S);
    dctx.imageSmoothingEnabled = true; dctx.drawImage(blob, 0, 0, S, S);
    // A round core under the dots, so the body always reads as a head, however the ribbon moves.
    dctx.fillStyle = BG(); dctx.beginPath(); dctx.arc(S * .5, S * .5, S * (small ? .37 : .31), 0, TAU); dctx.fill();
    dctx.drawImage(ribbonCv, 0, 0);
    bodyAt = t; bodyDirty = false; return true;
  }

  let last = 0;
  // ---------- Effects: confetti when it is happy, flames when it is angry. They exist only in those states. ----------
  const CONFETTI = ['#ff3b30', '#ffcc00', '#34c759', '#0a84ff', '#bf5af2', '#ff9f0a'];
  const bits: { x: number; y: number; vx: number; vy: number; a: number; va: number; c: number; age: number; max: number }[] = [];
  let fxK = 0, fxState: MascotState = 'idle', nextBit = 0, nextPuff = 0;
  const puffs: { x: number; y: number; age: number; max: number; r: number; ph: number }[] = [];
  const burst = (n: number) => { for (let i = 0; i < n && bits.length < 40; i++) { const ang = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 40 + Math.random() * 55; bits.push({ x: 50 + (Math.random() - .5) * 30, y: 30, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, a: Math.random() * TAU, va: (Math.random() - .5) * 14, c: i % CONFETTI.length, age: 0, max: 1.3 + Math.random() * .9 }); } };
  function paintFx(g: Ctx, _t: number, dt: number) {
    const u = S / 100, st = life.state;
    if (st === 'happy' && fxState !== 'happy') { burst(26); nextBit = 0; }
    fxState = st;
    if (st === 'happy' && life.since < 4 && (nextBit -= dt) <= 0) { burst(3); nextBit = .35; }
    if (bits.length) {
      g.save();
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]!; b.age += dt; if (b.age > b.max) { bits.splice(i, 1); continue; }
        b.vy += 120 * dt; b.vx *= 1 - dt * .8; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        const palette = opts.refined ? [mixHex(shown, '#ffffff', .7), shown, '#ffffff', mixHex(shown, '#000000', .35)] : CONFETTI;
        g.globalAlpha = Math.min(1, (b.max - b.age) * 3); g.fillStyle = palette[b.c % palette.length]!;
        g.save(); g.translate(b.x * u, b.y * u); g.rotate(b.a); g.fillRect(-1.6 * u, -.8 * u, 3.2 * u, 1.6 * u); g.restore();
      }
      g.restore();
    }
    // Smoke curls off the top of the head while it is angry.
    const angry = st === 'angry' || st === 'furious';
    if (angry && (nextPuff -= dt) <= 0 && puffs.length < 14) { puffs.push({ x: 50 + (Math.random() - .5) * 26, y: 17, age: 0, max: 1.6 + Math.random() * .8, r: 1.6 + Math.random() * 1.2, ph: Math.random() * TAU }); nextPuff = st === 'furious' ? .22 : .38; }
    if (puffs.length) {
      g.save();
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]!; p.age += dt; if (p.age > p.max) { puffs.splice(i, 1); continue; }
        const k = p.age / p.max; p.y -= (10 + 8 * k) * dt;
        g.globalAlpha = Math.sin(k * Math.PI) * .32; g.fillStyle = '#c4c7cc';
        g.beginPath(); g.arc((p.x + Math.sin(p.age * 3 + p.ph) * 2.2) * u, p.y * u, (p.r + k * 3.2) * u, 0, TAU); g.fill();
      }
      g.restore();
    }
  }
  // An aura of flames behind the head, in the face's own language: a dot-matrix flame around it, dithered with a Bayer matrix so it flickers cell by cell.
  const AURA_SLOTS = 64, AURA_RINGS = 11;
  function paintAura(g: Ctx, t: number, cx: number, cy: number, radius: number, furious: boolean) {
    const cell = S * .024, power = furious ? 1 : .7;
    // One path per colour instead of one per dot: three fills in total.
    const colours = opts.refined ? [mixHex(shown, '#ffffff', .65), shown, mixHex(shown, '#000000', .5)] : ['#ffe27a', '#ff9f0a', '#ff3b1d'];
    const paths = [new Path2D(), new Path2D(), new Path2D()];
    for (let a = 0; a < AURA_SLOTS; a++) {
      const th = a / AURA_SLOTS * TAU, up = Math.max(0, -Math.sin(th)), side = Math.abs(Math.cos(th));
      // Tall at the top, lower at the sides, almost none under the chin.
      const reach = .3 + 1.1 * up + .5 * side * (1 - up), tongue = .5 + .5 * Math.sin(th * 7 + t * 2.6 + Math.sin(t * 1.7) * 2), lick = .22 + .78 * tongue * tongue * (.65 + .35 * Math.sin(t * 7 + a * 1.7));
      const height = AURA_RINGS * power * reach * lick, cosT = Math.cos(th), sinT = Math.sin(th);
      for (let r = 0; r < AURA_RINGS; r++) {
        const v = clamp(1 - r / Math.max(.6, height), 0, 1) * (.72 + .28 * Math.sin(t * 13 + a * 2.3 + r * 1.9));
        if (v * 1.2 <= ((BAYER[(r % 4) * 4 + (a % 4)] ?? 0) + .5) / 16) continue;
        const d = radius * .96 + r * cell * .95, x = cx + cosT * d, y = cy + sinT * d, rad = cell * (.5 - r * .02), path = paths[v > .66 ? 0 : v > .36 ? 1 : 2]!;
        path.moveTo(x + rad, y); path.arc(x, y, rad, 0, TAU);
      }
    }
    g.save();
    for (let i = 0; i < 3; i++) { g.fillStyle = colours[i]!; g.fill(paths[i]!); }
    g.restore();
  }

  /** Advance to `nowMs` and paint. Under reduced motion the pose is still, but state changes show. */
  function draw(nowMs: number) {
    if (canvas.width !== S) build();
    const dt = last ? Math.min(.25, Math.max(0, (nowMs - last) / 1000)) : 0; last = nowMs;
    if (opts.reduced) { life.blink = 0; life.lookX = life.lookY = life.sx = life.sy = 0; life.hop = 0; life.rot = life.ox = life.oy = 0; life.time = .6; life.since = .6; }
    else stepLife(dt);
    const t = life.time, face: Face = { lookX: life.lookX, lookY: life.lookY, blink: life.blink, time: life.since, side: life.side, seed: .3 };
    const bodyChanged = paintBody(t);
    const tp = Math.min(1, (performance.now() - transAt) / DUR_FAST), te = tp < .5 ? 2 * tp * tp : 1 - Math.pow(-2 * tp + 2, 2) / 2;
    // A calm face (idle, thinking) only changes when it blinks or looks around: it is painted again only then.
    const calmFace = life.state === 'idle' || life.state === 'thinking';
    const key = opts.reduced ? `r|${life.state}` : calmFace ? `${life.state}|${life.side}|${Math.round(life.sx * 25)}|${Math.round(life.sy * 25)}|${Math.round(life.blink * 20)}` : '';
    const faceHit = key !== '' && key === faceKey;
    const pose = `${Math.round(life.ox * 20)}|${Math.round((life.oy - life.hop) * 20)}|${Math.round(life.rot * 400)}`;
    // Nothing moved since the last frame: the canvas already shows it.
    if (faceHit && !bodyChanged && pose === lastPose && tp >= 1 && fxK === 0 && !bits.length && !puffs.length) return;
    lastPose = pose;
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, S, S); lctx.drawImage(bodyCv, 0, 0);
    if (!faceHit) {
      fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, S, S); fctx.setTransform(S / 100, 0, 0, S / 100, 0, 0);
      // Too small to hold a dot grid: the eyes and mouth would turn into blobs, so they are drawn as smooth shapes.
      if (opts.style === 'pildora' || dispPx < 64) paintVector(fctx, face, life.sx, life.sy); else paintPixels(fctx, face, life.sx, life.sy);
      faceKey = key;
    }
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    // At small sizes the face grows around its centre so the eyes and mouth still read; the refined look makes it bigger and lifts it.
    const k = clamp(72 / dispPx, 1, 1.6) * (opts.refined ? 1.12 : 1), cx = S * .5, cy = S * .47, lift = opts.refined ? -S * .028 : 0;
    const faceAt = (img: HTMLCanvasElement) => lctx.drawImage(img, cx - cx * k, cy - cy * k + lift, S * k, S * k);
    if (tp < 1 && !opts.reduced) {
      lctx.save(); lctx.globalAlpha = 1 - te; lctx.filter = `blur(${te * BLUR_SMALL}px)`; faceAt(prevCv); lctx.restore();
      lctx.save(); lctx.globalAlpha = te; lctx.filter = `blur(${(1 - te) * BLUR_SMALL}px)`; faceAt(faceCv); lctx.restore();
    } else faceAt(faceCv);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S, S);
    // Making room around the head for the effects: it steps back a little while they play.
    const wantsFx = !opts.reduced && (life.state === 'happy' || life.state === 'angry' || life.state === 'furious') ? 1 : 0;
    fxK += (wantsFx - fxK) * Math.min(1, dt * 7); if (Math.abs(wantsFx - fxK) < .003) fxK = wantsFx;
    const hs = .9 - .2 * fxK, ho = S * (1 - hs) / 2 + S * .05 * fxK;
    if (!opts.reduced && fxK > .02 && (life.state === 'angry' || life.state === 'furious')) paintAura(ctx, life.time, S / 2, ho + hs * S / 2, hs * S * .44, life.state === 'furious');
    ctx.save(); ctx.translate(S / 2 + life.ox * S / 100, S * .5 + (life.oy - life.hop) * S / 100); ctx.rotate(life.rot); ctx.translate(-S / 2, -S * .5); ctx.drawImage(layer, S * (1 - hs) / 2, ho, S * hs, S * hs); ctx.restore();
    if (!opts.reduced && (fxK > 0 || bits.length)) paintFx(ctx, life.time, dt);
  }

  return {
    draw,
    setState,
    get state() { return life.state; },
    setPointer(p: { x: number; y: number } | null) { pointer = p; },
    setReduced(r: boolean) { opts.reduced = r; },
    setDisplaySize(px: number) { const next = Math.max(24, px); if (next !== dispPx) { faceKey = ''; lastPose = ''; } dispPx = next; },
    setAppearance(patch: Partial<MascotAppearance>) { if (patch.dark !== undefined && patch.dark !== opts.dark) bodyDirty = true; Object.assign(opts, patch); shown = legibleAccent(opts.accent, opts.dark); faceKey = ''; lastPose = ''; },
  };
}
