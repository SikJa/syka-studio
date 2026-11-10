/**
 * Settings › Apariencia options of this computer, after Syka Code's
 * `appearance.ts`: pointer cursors and pausing looping motion while another
 * window is in front, applied as attributes on <html>; the interface scale is
 * the window zoom main keeps under `dspro.ui.scale`.
 */

export type AppearancePrefs = { pointerCursors: boolean; pauseInBackground: boolean };
export const DEFAULT_APPEARANCE_PREFS: AppearancePrefs = { pointerCursors: true, pauseInBackground: true };
export const APPEARANCE_PREFS_KEY = 'dspro.ui.appearance.v1';
export const UI_SCALE_KEY = 'dspro.ui.scale';
export const UI_SCALE_STEPS = [80, 90, 100, 110, 125, 150] as const;
/** The same range main accepts (apps/desktop/src/ui-scale.ts). */
export const UI_SCALE_MIN = 70, UI_SCALE_MAX = 175, UI_SCALE_WHEEL_STEP = 5;
const CHANGED = 'syka:appearance-prefs';

function storage(): Pick<Storage, 'getItem' | 'setItem'> | undefined {
  try { return window.desktop?.preferences ?? window.localStorage; } catch { return undefined; }
}

export function appearancePrefs(): AppearancePrefs {
  try { return { ...DEFAULT_APPEARANCE_PREFS, ...JSON.parse(storage()?.getItem(APPEARANCE_PREFS_KEY) ?? '{}') }; }
  catch { return DEFAULT_APPEARANCE_PREFS; }
}

export function updateAppearancePrefs(patch: Partial<AppearancePrefs>): void {
  try { storage()?.setItem(APPEARANCE_PREFS_KEY, JSON.stringify({ ...appearancePrefs(), ...patch })); } catch { /* This session only. */ }
  applyAppearancePrefs();
  window.dispatchEvent(new CustomEvent(CHANGED));
}

export function onAppearancePrefsChange(listener: () => void): () => void {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
}

export function uiScale(): number {
  const raw = storage()?.getItem(UI_SCALE_KEY), percent = Math.round(Number(raw));
  return raw && Number.isFinite(percent) && percent >= UI_SCALE_MIN && percent <= UI_SCALE_MAX ? percent : 100;
}

/** One step larger (+1) or smaller (−1) of the interface scale; 0 goes back to 100%. */
export function stepUiScale(direction: -1 | 0 | 1): void {
  if (direction === 0) return setUiScale(100);
  const current = uiScale();
  setUiScale((direction > 0 ? UI_SCALE_STEPS.find(step => step > current) : [...UI_SCALE_STEPS].reverse().find(step => step < current)) ?? current);
}

/** Main applies the zoom as soon as the preference is written. */
export function setUiScale(percent: number): void {
  try { storage()?.setItem(UI_SCALE_KEY, String(percent)); } catch { /* This session only. */ }
  window.dispatchEvent(new CustomEvent(CHANGED));
}

let wheelScale = false;
/**
 * Ctrl + wheel scales the interface, as Ctrl + and Ctrl − do. The canvas and the timeline keep their own
 * Ctrl + wheel zoom: they take the event first, and one already taken is left alone.
 */
export function installWheelScale(): void {
  if (wheelScale || typeof window === "undefined") return;
  wheelScale = true;
  let last = 0;
  window.addEventListener("wheel", event => {
    if (!event.ctrlKey || event.defaultPrevented || event.deltaY === 0) return;
    event.preventDefault();
    // Small steps, one per frame at most: the window follows the wheel instead of jumping between the six presets.
    if (event.timeStamp - last < 40) return;
    last = event.timeStamp;
    const next = Math.min(UI_SCALE_MAX, Math.max(UI_SCALE_MIN, uiScale() + (event.deltaY < 0 ? UI_SCALE_WHEEL_STEP : -UI_SCALE_WHEEL_STEP)));
    if (next !== uiScale()) setUiScale(next);
  }, { passive: false });
}

let syncPause: (() => void) | undefined;
/** Puts the prefs on <html>; call once at startup and after each change. */
export function applyAppearancePrefs(): void {
  const prefs = appearancePrefs();
  const root = document.documentElement;
  root.dataset.sykaPointer = prefs.pointerCursors ? 'true' : 'false';
  if (!syncPause) {
    syncPause = () => { root.dataset.sykaPaused = appearancePrefs().pauseInBackground && !document.hasFocus() ? 'true' : 'false'; };
    window.addEventListener('focus', syncPause);
    window.addEventListener('blur', syncPause);
  }
  syncPause();
}
