/* Copied from Syka Code (src/renderer/src/features/thread/proximity/bookmarks.ts)
 * on 2026-11-07. In Syka Studio the marks live in the app's durable UI
 * preferences (window.desktop.preferences, saved in the data folder), so they
 * survive updates and do not depend on the page's origin; plain localStorage
 * is the fallback outside the desktop app. */
import { useCallback, useSyncExternalStore } from "react";

/** Marked messages of each chat, by message id (not by position). Only on this device. */
const KEY = "dspro.ui.chat.bookmarks.v1";
const listeners = new Set<() => void>();
const EMPTY: ReadonlySet<string> = new Set();
let cache: { raw: string | null; sets: Map<string, ReadonlySet<string>> } = { raw: null, sets: new Map() };

type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void };
function storage(): Storage | undefined {
  try { return (window as { desktop?: { preferences?: Storage } }).desktop?.preferences ?? window.localStorage; } catch { return undefined; }
}

function readAll(): Map<string, ReadonlySet<string>> {
  let raw: string | null = null;
  try {
    raw = storage()?.getItem(KEY) ?? null;
  } catch {
    return cache.sets;
  }
  if (raw === cache.raw) return cache.sets;
  const sets = new Map<string, ReadonlySet<string>>();
  try {
    const parsed: unknown = raw === null ? {} : JSON.parse(raw);
    if (parsed !== null && typeof parsed === "object") {
      for (const [chatId, ids] of Object.entries(parsed)) {
        if (Array.isArray(ids)) sets.set(chatId, new Set(ids.filter((id): id is string => typeof id === "string")));
      }
    }
  } catch {
    // A broken value reads as empty.
  }
  cache = { raw, sets };
  return sets;
}

function write(sets: Map<string, ReadonlySet<string>>): void {
  const plain: Record<string, string[]> = {};
  for (const [chatId, ids] of sets) if (ids.size > 0) plain[chatId] = [...ids];
  try {
    storage()?.setItem(KEY, JSON.stringify(plain));
  } catch {
    return;
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** A chat's marked messages and how to mark or unmark one. */
export function useThreadBookmarks(chatId: string): { readonly marked: ReadonlySet<string>; readonly toggle: (messageId: string) => void } {
  const marked = useSyncExternalStore(subscribe, () => readAll().get(chatId) ?? EMPTY);
  const toggle = useCallback(
    (messageId: string) => {
      const sets = new Map(readAll());
      const next = new Set(sets.get(chatId) ?? EMPTY);
      if (next.has(messageId)) next.delete(messageId);
      else next.add(messageId);
      sets.set(chatId, next);
      write(sets);
    },
    [chatId],
  );
  return { marked, toggle };
}
