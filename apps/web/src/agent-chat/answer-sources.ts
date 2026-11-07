/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// When a turn searched the web its Web Search card already lists the sources,
// so the «Sources:» block the model appends at the end of its answer is left out
// of the chat view (the stored message keeps it). As Syka Code's splitSources.

import type { Item } from '@diffusionstudio/agent-chat';

/** A trailing «Sources:» / «Fuentes:» heading followed only by list lines or links. */
const TRAILING_SOURCES = /\n+(?:#{1,6}\s*|\*\*)?(?:sources|fuentes|referencias)(?:\*\*)?\s*:?\s*(?:\*\*)?\s*\n(?:\s*(?:[-*•]|\d+[.)])?\s*(?:\[[^\]\n]*\]\([^)\n]*\)|<?https?:\/\/\S+>?|[^\n]{0,160}https?:\/\/[^\n]+)\s*\n?)+\s*$/i;

export function withoutTrailingSources(text: string): string {
  const stripped = text.replace(TRAILING_SOURCES, '');
  return stripped === text ? text : stripped.trimEnd();
}

const views = new WeakMap<Item, Item>();

/** The answer as the chat shows it: without its sources block when the card already lists them. */
export function answerView(item: Item, searchedWeb: boolean): Item {
  if (!searchedWeb || item.kind !== 'assistant') return item;
  const cached = views.get(item);
  if (cached) return cached;
  const text = withoutTrailingSources(item.text);
  const view = text === item.text ? item : { ...item, text };
  views.set(item, view);
  return view;
}
