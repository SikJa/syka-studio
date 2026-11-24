/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// Syka shows no native tooltips: the grey system box that a `title` attribute pops up on hover is gone everywhere.
// Before the browser's hover delay runs out, the title of the element under the pointer and of its ancestors is
// taken off; a control with no other name keeps it as its aria-label, so screen readers lose nothing.

let installed = false;

function strip(start: EventTarget | null): void {
  for (let node = start instanceof Element ? start : null; node; node = node.parentElement) {
    const title = node.getAttribute('title');
    if (title === null) continue;
    if (title && !node.hasAttribute('aria-label') && !node.textContent?.trim()) node.setAttribute('aria-label', title);
    node.removeAttribute('title');
  }
}

export function disableNativeTooltips(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('pointerover', event => strip(event.target), { capture: true, passive: true });
  document.addEventListener('focusin', event => strip(event.target), { capture: true });
}
