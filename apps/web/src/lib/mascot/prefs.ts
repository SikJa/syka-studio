/**
 * The mascot's settings, kept on this computer like `general-prefs`: in the desktop
 * preferences, with localStorage as the browser fallback. Plain functions, so the Solid
 * settings and the React chat read the same values.
 */
import { MASCOT_FACE_STYLES, MASCOT_MOVEMENTS, MASCOT_TRAILS, type MascotEyeColor, type MascotFaceStyle, type MascotMovement, type MascotTrail } from './types';

export type MascotPrefs = {
  /** Alive. When it is off, Syka shows its plain orb, without face or movement. */
  enabled: boolean;
  /** `always` goes to where the agent works; `home` does everything from its place. */
  travel: 'always' | 'home';
  faceStyle: MascotFaceStyle;
  movement: MascotMovement;
  trail: MascotTrail;
  /** How much of the trail is left behind (0.5 to 3.5). */
  trailIntensity: number;
  /** Size of the dots (1.1 is the finest). */
  dotSize: number;
  eyeColor: MascotEyeColor;
  /** The refined look (see the renderer): on unless the person turns it off. */
  refined: boolean;
  /** A soft whoosh when it travels and a blip when something fails. */
  sounds: boolean;
  soundVolume: number;
};

export const DEFAULT_MASCOT_PREFS: MascotPrefs = {
  enabled: true, travel: 'always', faceStyle: 'led-fino', movement: 'resorte', trail: 'ecos', trailIntensity: 2,
  dotSize: 1.1, eyeColor: 'white', refined: true, sounds: false, soundVolume: .6,
};

export const MASCOT_PREFS_KEY = 'dspro.ui.mascot.v1';
const CHANGED = 'syka:mascot-prefs';

function storage(): Pick<Storage, 'getItem' | 'setItem'> | undefined {
  try { return window.desktop?.preferences ?? window.localStorage; } catch { return undefined; }
}

const oneOf = <T extends string>(list: readonly T[], value: unknown, fallback: T): T => (list.includes(value as T) ? (value as T) : fallback);
const number = (value: unknown, min: number, max: number, fallback: number) => (typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback);

/** Anything stored by another version is cleaned: unknown values fall back to the default. */
export function sanitizeMascotPrefs(stored: Partial<Record<keyof MascotPrefs, unknown>>): MascotPrefs {
  const d = DEFAULT_MASCOT_PREFS;
  return {
    enabled: typeof stored.enabled === 'boolean' ? stored.enabled : d.enabled,
    travel: stored.travel === 'home' ? 'home' : 'always',
    faceStyle: oneOf(MASCOT_FACE_STYLES, stored.faceStyle, d.faceStyle),
    movement: oneOf(MASCOT_MOVEMENTS, stored.movement, d.movement),
    trail: oneOf(MASCOT_TRAILS, stored.trail, d.trail),
    trailIntensity: number(stored.trailIntensity, .5, 3.5, d.trailIntensity),
    dotSize: number(stored.dotSize, 1.1, 3.4, d.dotSize),
    eyeColor: stored.eyeColor === 'accent' ? 'accent' : 'white',
    refined: stored.refined !== false,
    sounds: typeof stored.sounds === 'boolean' ? stored.sounds : d.sounds,
    soundVolume: number(stored.soundVolume, 0, 1, d.soundVolume),
  };
}

let cached: MascotPrefs | undefined;
export function mascotPrefs(): MascotPrefs {
  if (cached) return cached;
  let stored: Partial<Record<keyof MascotPrefs, unknown>> = {};
  try { stored = JSON.parse(storage()?.getItem(MASCOT_PREFS_KEY) ?? '{}') ?? {}; } catch { stored = {}; }
  cached = sanitizeMascotPrefs(stored);
  return cached;
}

export function updateMascotPrefs(patch: Partial<MascotPrefs>): MascotPrefs {
  const next = sanitizeMascotPrefs({ ...mascotPrefs(), ...patch });
  cached = next;
  try { storage()?.setItem(MASCOT_PREFS_KEY, JSON.stringify(next)); } catch { /* Kept for this session only. */ }
  window.dispatchEvent(new CustomEvent(CHANGED));
  return next;
}

/** Calls `listener` whenever the prefs change in this window. */
export function onMascotPrefsChange(listener: () => void): () => void {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
}
