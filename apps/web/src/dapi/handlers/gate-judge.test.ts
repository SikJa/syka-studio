import { describe, expect, it } from 'vitest';
import { glowOf, isColouredLight, judgeFrames, judgeGlows, judgeLines, judgeZone, type Drawn, type FrameReading, type GlowStyle, type Rgba } from './gate-judge';

const W = 480, H = 270, STEP = 0.2;
const plate: Drawn = { stamp: 'plate', box: { minX: 40, minY: 20, maxX: 440, maxY: 250 }, order: 0, text: false };
const caption = (minX = 140): Drawn => ({ stamp: 'caption', box: { minX, minY: 200, maxX: minX + 200, maxY: 230 }, order: 1, text: true });
/** A busy frame: something on screen that keeps moving. */
const frame = (index: number, drawn: Drawn[] = [plate, caption()], overrides: Partial<FrameReading> = {}): FrameReading =>
  ({ content: 0.3, change: index === 0 ? Infinity : 4, drawn, width: W, height: H, ...overrides });
const film = (count: number, at: (index: number) => FrameReading = i => frame(i)) => Array.from({ length: count }, (_, i) => at(i));

describe('film gate', () => {
  it('keeps every text inside the recipe safe zone: below it is an error, past a side a warning, a short entrance is fine', () => {
    const zone = { top: 0.0875, bottom: 0.31, left: 0.06, right: 0.15 };
    const low: Drawn = { stamp: 'low', box: { minX: 140, minY: 200, maxX: 340, maxY: 230 }, order: 1, text: true, chars: 'Seguinos' };
    const inside: Drawn = { ...low, stamp: 'ok', box: { minX: 140, minY: 60, maxX: 340, maxY: 90 } };
    const wide: Drawn = { ...low, stamp: 'wide', box: { minX: 10, minY: 60, maxX: 470, maxY: 90 }, chars: 'Un título ancho' };
    expect(judgeZone(film(20, i => frame(i, [plate, { ...inside, chars: 'Listo' }])), STEP, zone)).toEqual([]);
    expect(judgeZone(film(20, i => frame(i, [plate, low])), STEP, zone)).toEqual([expect.objectContaining({ code: 'text-unsafe', severity: 'error', node: 'low' })]);
    expect(judgeZone(film(20, i => frame(i, [plate, wide])), STEP, zone)).toEqual([expect.objectContaining({ code: 'text-unsafe', severity: 'warning', node: 'wide' })]);
    expect(judgeZone(film(20, i => frame(i, i < 1 ? [plate, low] : [plate, { ...inside, chars: 'Seguinos' }])), STEP, zone)).toEqual([]);
  });

  it('passes a film where something is always on screen and moving', () => {
    expect(judgeFrames(film(60), STEP, 3)).toEqual([]);
  });

  it('fails an almost empty stretch, like a lone dot at second 21', () => {
    const readings = film(60, i => i >= 20 && i < 24 ? frame(i, [], { content: 0.001 }) : frame(i));
    expect(judgeFrames(readings, STEP, 3)).toEqual([expect.objectContaining({ code: 'empty-frames', severity: 'error', ranges: [{ start: 4, end: 4.8 }] })]);
  });

  it('lets a single dim frame pass: a fade through black is not a gap', () => {
    const readings = film(60, i => i === 10 ? frame(i, [], { content: 0.001 }) : frame(i));
    expect(judgeFrames(readings, STEP, 3)).toEqual([]);
  });

  it('warns on a still stretch over 3 s mid-film, lets a shorter hold be, and allows the final hold', () => {
    const midFreeze = film(60, i => i >= 10 && i < 28 ? frame(i, undefined, { change: 0 }) : frame(i));
    expect(judgeFrames(midFreeze, STEP, 3)).toEqual([expect.objectContaining({ code: 'frozen', severity: 'warning', ranges: [{ start: 1.8, end: 5.6 }] })]);
    const readingHold = film(60, i => i >= 10 && i < 20 ? frame(i, undefined, { change: 0 }) : frame(i));
    expect(judgeFrames(readingHold, STEP, 3)).toEqual([]);
    const finalHold = film(60, i => i >= 50 ? frame(i, undefined, { change: 0 }) : frame(i));
    expect(judgeFrames(finalHold, STEP, 3)).toEqual([]);
  });

  it('lets a recipe allow longer still stretches, as a screen recording under a voice', () => {
    const talk = film(60, i => i >= 10 && i < 40 ? frame(i, undefined, { change: 0 }) : frame(i));
    expect(judgeFrames(talk, STEP, 3)).toEqual([expect.objectContaining({ code: 'frozen' })]);
    expect(judgeFrames(talk, STEP, 3, 8)).toEqual([]);
    const tooLong = film(60, i => i >= 5 && i < 55 ? frame(i, undefined, { change: 0 }) : frame(i));
    expect(judgeFrames(tooLong, STEP, 3, 8)).toEqual([expect.objectContaining({ code: 'frozen' })]);
  });

  it('fails a button drawn over the typed text, as in second 6', () => {
    const button: Drawn = { stamp: 'send', box: { minX: 280, minY: 195, maxX: 340, maxY: 235 }, order: 2, text: false };
    const readings = film(60, i => i >= 30 && i < 34 ? frame(i, [plate, caption(), button]) : frame(i));
    expect(judgeFrames(readings, STEP, 3)).toEqual([expect.objectContaining({ code: 'text-covered', node: 'caption', other: 'send', ranges: [{ start: 6, end: 6.8 }] })]);
  });

  it('ignores full-frame layers drawn over everything on purpose', () => {
    const grain: Drawn = { stamp: 'grain', box: { minX: 0, minY: 0, maxX: W, maxY: H }, order: 2, text: false };
    expect(judgeFrames(film(60, i => frame(i, [plate, caption(), grain])), STEP, 3)).toEqual([]);
  });

  it('fails text that stays past the edge, not text sliding in', () => {
    const stuck = film(60, i => frame(i, [plate, caption(-60)]));
    expect(judgeFrames(stuck, STEP, 3)).toEqual([expect.objectContaining({ code: 'text-cut', node: 'caption', ranges: [{ start: 0, end: 12 }] })]);
    const sliding = film(60, i => i < 1 ? frame(i, [plate, caption(-60)]) : frame(i));
    expect(judgeFrames(sliding, STEP, 3)).toEqual([]);
  });

  it('warns when the product capture sits small in an empty frame, not when it fills it', () => {
    const card: Drawn = { stamp: 'capture', box: { minX: 200, minY: 110, maxX: 280, maxY: 160 }, order: 0, text: false, picture: true };
    const tiny = film(60, i => frame(i, [card], { content: 0.05 }));
    expect(judgeFrames(tiny, STEP, 3)).toEqual([expect.objectContaining({ code: 'small-subject', severity: 'warning', ranges: [{ start: 0, end: 12 }] })]);
    const pushedIn = film(60, i => frame(i, [{ ...card, box: { minX: 40, minY: 20, maxX: 440, maxY: 250 } }], { content: 0.6 }));
    expect(judgeFrames(pushedIn, STEP, 3)).toEqual([]);
  });

  it('finds each plan line whole inside the safe margin, even spread over several texts', () => {
    const word = (stamp: string, chars: string, minX: number, maxX: number): Drawn => ({ stamp, chars, text: true, order: 1, box: { minX, minY: 120, maxX, maxY: 150 } });
    const lines = [{ id: 'gancho', text: 'Editá video con agentes', start: 0, end: 4 }];
    const together = film(60, i => frame(i, [plate, word('a', 'Editá video', 100, 220), word('b', 'con agentes.', 230, 360)]));
    expect(judgeLines(together, STEP, lines)).toEqual([]);
    const atEdge = film(60, i => frame(i, [plate, word('a', 'Editá video con agentes', 2, 300)]));
    expect(judgeLines(atEdge, STEP, lines)).toEqual([expect.objectContaining({ code: 'line-unsafe', severity: 'error' })]);
    const elsewhere = film(60, i => i > 30 ? frame(i, [plate, word('a', 'Editá video con agentes', 100, 300)]) : frame(i, [plate]));
    expect(judgeLines(elsewhere, STEP, lines)).toEqual([expect.objectContaining({ code: 'line-missing', severity: 'warning' })]);
    expect(judgeLines(elsewhere, STEP, [{ ...lines[0]!, layer: 'a' }])).toEqual([expect.objectContaining({ code: 'line-missing', severity: 'error' })]);
    // A vertical recipe keeps the bottom fifth for the app's buttons and captions.
    const lowCaption = film(60, i => frame(i, [plate, word('a', 'Editá video con agentes', 100, 300)]).drawn.length ? frame(i, [plate, { ...word('a', 'Editá video con agentes', 100, 300), box: { minX: 100, minY: 230, maxX: 300, maxY: 255 } }]) : frame(i));
    expect(judgeLines(lowCaption, STEP, lines)).toEqual([]);
    expect(judgeLines(lowCaption, STEP, [{ ...lines[0]!, margins: { top: 0.08, bottom: 0.2, left: 0.06, right: 0.15 } }])).toEqual([expect.objectContaining({ code: 'line-unsafe' })]);
    // A wrong layer name never hides a line that does show whole.
    expect(judgeLines(together, STEP, [{ ...lines[0]!, layer: 'texto' }])).toEqual([]);
  });

  it('fails two captions laid over each other', () => {
    const next: Drawn = { stamp: 'next', box: { minX: 150, minY: 205, maxX: 330, maxY: 232 }, order: 2, text: true };
    const readings = film(60, i => i >= 40 && i < 43 ? frame(i, [plate, caption(), next]) : frame(i));
    expect(judgeFrames(readings, STEP, 3)).toEqual([expect.objectContaining({ code: 'text-overlap', node: 'caption', other: 'next', ranges: [{ start: 8, end: 8.6 }] })]);
  });
});

describe('light blobs', () => {
  /** What a page's computed styles spell: rgb(), rgba() and transparent. */
  const colour = (token: string): Rgba | null => {
    if (token === 'transparent') return [0, 0, 0, 0];
    const parts = /rgba?\(([^)]*)\)/.exec(token)?.[1]?.split(',').map(Number);
    return parts ? [parts[0]!, parts[1]!, parts[2]!, parts[3] ?? 1] : null;
  };
  const FRAME = { width: 480, height: 270 };
  /** Styles of an element at the scale of a 1920 px page drawn 480 px wide. */
  const style = (overrides: Partial<GlowStyle>): GlowStyle => ({ backgroundImage: 'none', backgroundColor: 'rgba(0, 0, 0, 0)', filter: 'none', boxShadow: 'none', width: 275, height: 275, scale: 0.25, ...overrides });

  it('tells coloured light from dark, grey and faint colours', () => {
    expect(isColouredLight([86, 110, 255, 0.55])).toBe(true);
    expect(isColouredLight([60, 200, 230, 0.25])).toBe(true);
    expect(isColouredLight([7, 11, 26, 0.75])).toBe(false);
    expect(isColouredLight([255, 255, 255, 0.6])).toBe(false);
    expect(isColouredLight([128, 128, 128, 1])).toBe(false);
    expect(isColouredLight([86, 110, 255, 0.05])).toBe(false);
  });

  it('finds the orbs of the comparison of 20/11: large radial gradients of colour fading out', () => {
    const orb = style({ backgroundImage: 'radial-gradient(circle, rgba(86, 110, 255, 0.55) 0%, rgba(0, 0, 0, 0) 68%)' });
    expect(glowOf(orb, FRAME, colour)).toEqual({ how: 'gradient', share: expect.closeTo(0.58, 2) });
  });

  it('lets a dark vignette, a white spotlight and a small coloured glow be', () => {
    const vignette = style({ width: 480, height: 270, backgroundImage: 'radial-gradient(rgba(7, 11, 26, 0) 40%, rgba(7, 11, 26, 0.75) 100%)' });
    const spotlight = style({ backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0) 70%)' });
    const dot = style({ width: 40, height: 40, backgroundImage: 'radial-gradient(rgba(86, 110, 255, 0.8) 0%, rgba(0, 0, 0, 0) 70%)' });
    const button = style({ width: 60, height: 20, backgroundColor: 'rgb(255, 120, 40)', boxShadow: 'rgba(255, 120, 40, 0.6) 0px 0px 24px 0px' });
    for (const calm of [vignette, spotlight, dot, button]) expect(glowOf(calm, FRAME, colour)).toBeNull();
  });

  it('finds blurred coloured circles and huge coloured shadows', () => {
    expect(glowOf(style({ backgroundColor: 'rgb(168, 96, 255)', filter: 'blur(120px)', width: 150, height: 150 }), FRAME, colour)).toEqual(expect.objectContaining({ how: 'blur' }));
    expect(glowOf(style({ fill: 'rgb(60, 200, 230)', blur: 90, width: 150, height: 150 }), FRAME, colour)).toEqual(expect.objectContaining({ how: 'blur' }));
    expect(glowOf(style({ width: 10, height: 10, boxShadow: 'rgba(86, 110, 255, 0.6) 0px 0px 300px 200px' }), FRAME, colour)).toEqual(expect.objectContaining({ how: 'shadow' }));
    expect(glowOf(style({ backgroundColor: 'rgb(128, 128, 128)', filter: 'blur(120px)' }), FRAME, colour)).toBeNull();
  });

  it('fails a film with blobs on screen, names the box, and lets a blob of one frame pass', () => {
    const blob = { stamp: 'placa.tsx:ab12', what: 'div', share: 0.4, how: 'gradient' as const };
    const readings = film(30, i => frame(i, [plate], { glows: [blob] }));
    expect(judgeGlows(readings, STEP)).toEqual([expect.objectContaining({ code: 'glow-blobs', severity: 'error', node: 'placa.tsx:ab12', ranges: [{ start: 0, end: 6 }] })]);
    expect(judgeGlows(film(30, i => frame(i, [plate], { glows: i === 3 ? [blob] : [] })), STEP)).toEqual([]);
    expect(judgeGlows(film(30), STEP)).toEqual([]);
  });
});
