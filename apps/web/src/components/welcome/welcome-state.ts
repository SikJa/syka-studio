/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import { createRoot, createSignal } from 'solid-js';

/** Seen once per computer: the welcome opens by itself on the first start of the desktop app. */
export const WELCOME_KEY = 'syka.welcome.v1';

const state = createRoot(() => createSignal(false));
export const welcomeOpen = state[0];
const setOpen = state[1];

/** Opens the welcome again, from the Help menu or a preview. */
export function requestWelcome(): void { setOpen(true); }

export function closeWelcome(): void {
  setOpen(false);
  try { localStorage.setItem(WELCOME_KEY, new Date().toISOString()); } catch { /* It opens again next time; nothing breaks. */ }
}

/** First start of the desktop app, or `welcome=1` in the address to preview it without reinstalling. */
export function shouldOpenWelcome(location: { search: string; hash: string }, desktop: boolean, seen: () => string | null): boolean {
  if (/[?&]welcome=1\b/.test(location.search) || /[?&]welcome=1\b/.test(location.hash)) return true;
  if (!desktop) return false;
  try { return !seen(); } catch { return false; }
}
