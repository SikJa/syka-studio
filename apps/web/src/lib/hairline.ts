/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Panel lines are 1 px tracks of the editor grid. Below 100% interface scale a
// CSS pixel is less than a screen pixel, and Chromium snaps backgrounds to whole
// screen pixels, so a 0.9 px line could round to nothing and vanish (Sikora,
// 2026-11-07, at 90%). `--hairline` is always at least one screen pixel.

let started = false;

export function hairlinePx(devicePixelRatio: number): number {
  return devicePixelRatio > 0 && devicePixelRatio < 1 ? 1 / devicePixelRatio : 1;
}

export function trackHairline(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  const sync = () => document.documentElement.style.setProperty('--hairline', `${hairlinePx(window.devicePixelRatio)}px`);
  sync();
  // A zoom change resizes the viewport in CSS pixels.
  window.addEventListener('resize', sync);
}
