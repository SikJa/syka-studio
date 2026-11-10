/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

/**
 * Settings › Apariencia › Escala de interfaz: the window's zoom, kept as a
 * desktop preference so it survives restarts. Ctrl + / Ctrl − / Ctrl 0 (the
 * View menu) and the settings slider both go through here.
 */
import type { BrowserWindow } from 'electron';

export const UI_SCALE_KEY = 'dspro.ui.scale';
export const UI_SCALE_STEPS = [80, 90, 100, 110, 125, 150] as const;

/** Ctrl + wheel moves in small steps between these, so the scale is any whole percent in the range. */
export const UI_SCALE_MIN = 70, UI_SCALE_MAX = 175;

export function parseUiScale(value: string | null): number {
  const percent = Math.round(Number(value));
  return value !== null && value !== '' && Number.isFinite(percent) && percent >= UI_SCALE_MIN && percent <= UI_SCALE_MAX ? percent : 100;
}

/** The next step up (+1) or down (−1) from `percent`; 0 resets. */
export function stepUiScale(percent: number, direction: -1 | 0 | 1): number {
  if (direction === 0) return 100;
  // From a value between two steps (set with the wheel) the keys land on the nearest step that way.
  const current = parseUiScale(String(percent));
  const next = direction > 0 ? UI_SCALE_STEPS.find(step => step > current) : [...UI_SCALE_STEPS].reverse().find(step => step < current);
  return next ?? current;
}

export function applyUiScale(window: BrowserWindow | null | undefined, percent: number): void {
  if (!window || window.isDestroyed()) return;
  window.webContents.setZoomFactor(parseUiScale(String(percent)) / 100);
}
