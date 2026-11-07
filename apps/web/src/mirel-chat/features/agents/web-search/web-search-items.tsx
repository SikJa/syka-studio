/** @jsxImportSource react */
/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// A turn's web searches as one Rare UI Web Search, after Syka Code's
// features/thread/web-search/web-search-items.tsx: the pill with the query
// while it searches and, when done, «Buscó en N sitios» with the sources.
// Studio's searches arrive as Codex `webSearch` (a JSON list of results) or
// Claude `WebSearch` / `WebFetch` (text with links); the sources are read
// from either, even when the output was trimmed for the chat snapshot.

import { useEffect, useState, type JSX } from "react";
import type { Item } from "@diffusionstudio/agent-chat";
import { WebSearch, type WebSource } from "./WebSearch";

type Tool = Extract<Item, { kind: "tool" }>;

/** A web search or a page read: it goes in the Web Search card, not in the steps. */
export function isWebItem(item: Item): item is Tool {
  return item.kind === "tool" && /web.?search|websearch|web.?fetch/i.test(item.name);
}

const isUrl = (value: string) => /^https?:\/\//i.test(value.trim());

const unescape = (value: string) => {
  try { return JSON.parse(`"${value}"`) as string; } catch { return value; }
};

/** Title and URL of each result, from a JSON list or from text with links. */
export function sourcesOf(output: string): { title: string; url: string }[] {
  const found: { title: string; url: string }[] = [];
  const add = (title: string, url: string) => {
    if (!isUrl(url) || found.some(source => source.url === url)) return;
    found.push({ title: title.trim() || hostOf(url), url });
  };
  // JSON results: each object (or the trimmed last one), "title" and "url" in either order.
  for (const match of output.matchAll(/\{[^{}]*\}|\{[^{}]*$/g)) {
    const object = match[0];
    const url = /"url"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(object)?.[1];
    if (!url) continue;
    const title = /"title"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(object)?.[1];
    add(title ? unescape(title) : "", unescape(url));
  }
  // Markdown links [title](url).
  for (const match of output.matchAll(/\[([^\]\n]{1,200})\]\((https?:\/\/[^)\s]+)\)/g)) add(match[1]!, match[2]!);
  return found;
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

export interface WebSearchState {
  readonly sources: WebSource[];
  readonly searching: boolean;
  readonly query: string | null;
}

export function webSearchState(items: readonly Item[]): WebSearchState {
  const sources: WebSource[] = [];
  let query: string | null = null;
  let searching = false;
  for (const item of items) {
    if (!isWebItem(item)) continue;
    if (item.status === "running") searching = true;
    const detail = item.detail?.split("\n")[0]?.trim() ?? "";
    if (detail && !isUrl(detail) && !/^[[{]/.test(detail)) query ??= detail.replace(/^«|»$/g, "");
    for (const source of sourcesOf(item.output ?? "")) {
      if (!sources.some(existing => existing.url === source.url)) sources.push({ id: source.url, ...source });
    }
    // A page read with no results: the page itself is the source.
    if (isUrl(detail) && !sources.some(source => source.url === detail)) sources.push({ id: detail, title: hostOf(detail), url: detail });
  }
  return { sources, searching, query };
}

/** After it finishes, how long the closing animation lasts; then it stays still. */
const SETTLE_MS = 1500;

export function WebSearchBlock({ items }: { items: readonly Item[] }): JSX.Element {
  const { sources, searching, query } = webSearchState(items);
  // Animates once: while searching and on finishing. A finished one (repainted
  // when scrolling or in an old chat) stays still and does not animate again.
  const [settled, setSettled] = useState(!searching);
  useEffect(() => {
    if (searching) return undefined;
    const timer = setTimeout(() => setSettled(true), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [searching]);
  return (
    <WebSearch
      className="w-full"
      // Folded at first: «Buscó en N sitios»; the sources open with a click (Sikora, 2026-11-07).
      defaultOpen={false}
      still={!searching && settled}
      sources={sources}
      status={searching ? "searching" : "done"}
      {...(query === null ? {} : { query })}
    />
  );
}
