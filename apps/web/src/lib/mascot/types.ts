/** The mascot's faces. Every state is drawn by `renderer.ts`; this file is only names. */
export type MascotState =
  | 'idle' | 'thinking' | 'searching' | 'listening' | 'happy' | 'error' | 'sleeping' | 'usage'
  | 'angry' | 'furious' | 'confused' | 'waiting' | 'impatient' | 'surprised' | 'notify'
  | 'audio' | 'logo' | 'track' | 'captions' | 'review' | 'reference';

export const MASCOT_STATES: readonly MascotState[] = [
  'idle', 'thinking', 'searching', 'listening', 'happy', 'error', 'sleeping', 'usage',
  'angry', 'furious', 'confused', 'waiting', 'impatient', 'surprised', 'notify',
  'audio', 'logo', 'track', 'captions', 'review', 'reference',
];

/** How the eyes and mouth are made. */
export type MascotFaceStyle = 'led-fino' | 'led-redondo' | 'pixelada' | 'ascii' | 'pildora' | 'dither' | 'halftone';
export const MASCOT_FACE_STYLES: readonly MascotFaceStyle[] = ['led-fino', 'led-redondo', 'pixelada', 'ascii', 'pildora', 'dither', 'halftone'];

/** How it travels between places. */
export type MascotMovement = 'resorte' | 'planeo' | 'portal' | 'espiral' | 'rayo';
export const MASCOT_MOVEMENTS: readonly MascotMovement[] = ['resorte', 'planeo', 'portal', 'espiral', 'rayo'];

/** What it leaves behind while it moves. */
export type MascotTrail = 'ecos' | 'cometa' | 'particulas' | 'ninguna';
export const MASCOT_TRAILS: readonly MascotTrail[] = ['ecos', 'cometa', 'particulas', 'ninguna'];

export type MascotEyeColor = 'accent' | 'white';

/** How the happy face is drawn. */
export type MascotHappy = 'arcos' | 'sonrisa' | 'mejillas';
export const MASCOT_HAPPY: readonly MascotHappy[] = ['arcos', 'sonrisa', 'mejillas'];
