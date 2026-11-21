/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The theme change as BoardUI's ThemeToggle does it (MIT, Copyright (c) 2026 Mertcan Dundar
// Esmergul; see CREDITS.md): the View Transitions API freezes the old screen and the new
// theme grows over it in a soft-edged circle from where the person clicked.

const DURATION = 820;
const EASING = 'cubic-bezier(0.16, 1, 0.3, 1)';
const STYLE_ID = 'syka-theme-reveal';

type Origin = { x: number; y: number };
type TransitionDocument = Document & { startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void> } };

let running = false;

const mask = () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" /></filter></defs><circle cx="50" cy="50" r="42" fill="white" filter="url(#blur)" /></svg>';
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

function installStyle({ x, y }: Origin, radius: number) {
  document.getElementById(STYLE_ID)?.remove();
  const size = radius * 2.5;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  // The browser's own crossfade is off so only the circle runs, and every transition in the
  // page is frozen so the circle holds the finished palette, not a frame still fading.
  style.textContent = `
    ::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
    ::view-transition-old(root) { z-index: 1; }
    ::view-transition-new(root) {
      z-index: 2;
      -webkit-mask-image: ${mask()}; mask-image: ${mask()};
      -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat;
      animation: syka-theme-reveal ${DURATION}ms ${EASING} both;
    }
    @keyframes syka-theme-reveal {
      from { -webkit-mask-position: ${x}px ${y}px; mask-position: ${x}px ${y}px; -webkit-mask-size: 0 0; mask-size: 0 0; }
      to {
        -webkit-mask-position: ${x - size / 2}px ${y - size / 2}px; mask-position: ${x - size / 2}px ${y - size / 2}px;
        -webkit-mask-size: ${size}px ${size}px; mask-size: ${size}px ${size}px;
      }
    }
    .syka-theme-revealing, .syka-theme-revealing * { transition: none !important; }
  `;
  document.head.appendChild(style);
  return style;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  || document.documentElement.dataset.motion === 'reduced' || document.documentElement.dataset.sykaMotion === 'reduced';

/**
 * Applies `apply` (the theme change) inside a circular reveal from the click, or from the
 * control's centre when it came from the keyboard. Without the API or with reduced motion it
 * applies at once.
 */
export async function revealTheme(apply: () => void, event?: MouseEvent) {
  const root = document.documentElement;
  const transitions = document as TransitionDocument;
  if (!transitions.startViewTransition || reducedMotion()) { apply(); return; }
  if (running) return;
  const target = event?.currentTarget instanceof HTMLElement ? event.currentTarget.getBoundingClientRect() : null;
  const fromPointer = event && !(event.clientX === 0 && event.clientY === 0);
  const x = Math.min(Math.max(fromPointer ? event.clientX : target ? target.left + target.width / 2 : innerWidth / 2, 0), innerWidth);
  const y = Math.min(Math.max(fromPointer ? event.clientY : target ? target.top + target.height / 2 : innerHeight / 2, 0), innerHeight);
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  running = true;
  root.classList.add('syka-theme-revealing');
  const style = installStyle({ x, y }, radius);
  try {
    const before = root.dataset.kbTheme;
    await transitions.startViewTransition(async () => {
      apply();
      // Kobalte writes the attribute from an effect and the accent follows it from an observer.
      if (root.dataset.kbTheme === before) await new Promise(resolve => setTimeout(resolve));
      await Promise.resolve();
    }).finished;
  } catch {
    // An aborted transition still leaves the new theme applied.
  } finally {
    style.remove();
    root.classList.remove('syka-theme-revealing');
    running = false;
  }
}
