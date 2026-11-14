/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

/** @jsxImportSource react */
// The installer's mascot is the app's own component, bundled by build-ui.mjs, so it moves and reacts exactly as in Syka.
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { SykaOrganicMascot } from '@/mirel-chat/features/agents/syka-organic-mascot';
import type { MascotActivity } from '@/lib/syka-mascot';

const roots = new Map<Element, Root>();

/** Draws the mascot in `host` with an activity ('ready' celebrates, 'thinking' works); calling again changes its face. */
function mount(host: Element, activity: MascotActivity, size: number) {
  const root = roots.get(host) ?? createRoot(host);
  roots.set(host, root);
  root.render(createElement(SykaOrganicMascot, { activity, size, interactive: true }));
}

(window as unknown as { sykaMascot: typeof mount }).sykaMascot = mount;
