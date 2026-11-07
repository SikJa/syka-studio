import { createEffect, createMemo, createSignal, on, onCleanup } from 'solid-js';
import type { Item, UsageLimits } from '@diffusionstudio/agent-chat';

/**
 * The extra signals the mascot reads besides the tools of the turn. Each one comes from
 * something real: the microphone, the draft in the composer, the clock of a running turn,
 * an error from the provider. None is invented, and none reads more than it must.
 */
export const WAITING_WORDS = 20;            // a draft this long means the person is still writing
export const TYPING_RECENT_MS = 60_000;     // ...and it only counts while they keep typing
export const SLOW_TURN_MS = 6 * 60_000;     // a turn that takes this long makes the mascot impatient
export const SLEEP_AFTER_MS = 90_000;       // nothing happening for this long and it dozes off
export const AWAY_SLEEP_MS = 40_000;        // ...or the person leaves the app for this long
export const HAPPY_MS = 4_000;              // how long a finished turn is celebrated
export const LOW_USAGE_PERCENT = 10;        // less usage left than this shows the empty battery

/** The microphone is recording a dictation (set by the dictation hook). */
export const [dictating, setDictating] = createSignal(false);
const LIMITS_KEY = 'syka.mascot.limits.v1';
function storedLimits(): UsageLimits | null {
  try { const value = JSON.parse(localStorage.getItem(LIMITS_KEY) ?? 'null') as UsageLimits | null; return Array.isArray(value?.windows) ? value : null; } catch { return null; }
}
/** The plan usage the provider reported last. It is remembered, so a fresh window knows it before the first turn. */
export const [usageLimits, setUsageLimits] = createSignal<UsageLimits | null>(storedLimits());
export function reportUsageLimits(limits: UsageLimits): void {
  setUsageLimits(limits);
  try { localStorage.setItem(LIMITS_KEY, JSON.stringify(limits)); } catch { /* Kept for this session only. */ }
}
/** Percentage left in the tightest window that has not reset yet; null while nothing is known. */
export function remainingPercent(limits: UsageLimits | null, nowSeconds = Date.now() / 1000): number | null {
  const open = (limits?.windows ?? []).filter(window => window.resetsAt === undefined || window.resetsAt > nowSeconds);
  return open.length ? Math.max(0, 100 - Math.max(...open.map(window => window.usedPercent))) : null;
}

export type MascotSignals = { listening?: boolean; typingLong?: boolean; slow?: boolean; usageLow?: boolean; justFinished?: boolean; sleepy?: boolean };

/** True once `text` has `count` words; stops reading as soon as it knows. */
export function wordsAtLeast(text: string, count: number): boolean {
  let words = 0, inside = false;
  for (let i = 0; i < text.length; i++) {
    const space = text.charCodeAt(i) <= 32;
    if (!space && !inside && ++words >= count) return true;
    inside = !space;
  }
  return false;
}

/**
 * The provider says the plan or the credits ran out: HTTP 402 or 429 and the words that go with
 * them. Providers send this as plain text in an error notice, so it is recognised by what it says.
 */
export function isUsageLimitText(text: string): boolean {
  return /\b(402|429)\b/.test(text)
    || /payment required|insufficient[\s_-]*(credits?|quota|funds|balance)|quota[\s_-]*(exceeded|exhausted)|exceeded your (current )?quota|usage[\s_-]*limit|rate[\s_-]*limit|out of credits|no credits|credit balance|resource_exhausted/i.test(text)
    || /se agot[óo] (la cuota|el uso|los cr[eé]ditos)|l[ií]mite de uso|sin cr[eé]ditos|cuota (agotada|excedida)|limit[óo] esta solicitud/i.test(text);
}

/** The mascot's extra signals for one chat, as a function of what is on screen. Call it inside a component. */
export function createMascotSignals(input: { items: () => readonly Item[]; running: () => boolean; draftText: () => string }): () => MascotSignals {
  const [now, setNow] = createSignal(Date.now());
  const [startedAt, setStartedAt] = createSignal<number | null>(null);
  const [finished, setFinished] = createSignal(false);
  const [lastTyped, setLastTyped] = createSignal(0);
  const [lastActive, setLastActive] = createSignal(Date.now());
  // When the window lost focus (null while it has it): leaving the app is what puts it to sleep, even with no mouse around.
  const [awaySince, setAwaySince] = createSignal<number | null>(document.hasFocus() ? null : Date.now());
  let happy: ReturnType<typeof setTimeout> | undefined;

  const tick = setInterval(() => setNow(Date.now()), 5_000);
  const touch = () => { const t = Date.now(); if (t - lastActive() > 1_000) setLastActive(t); };
  window.addEventListener('pointerdown', touch, true); window.addEventListener('keydown', touch, true); window.addEventListener('focus', touch);
  const left = () => setAwaySince(Date.now()), back = () => setAwaySince(null);
  window.addEventListener('blur', left); window.addEventListener('focus', back);
  onCleanup(() => {
    window.removeEventListener('blur', left); window.removeEventListener('focus', back); clearInterval(tick); clearTimeout(happy); window.removeEventListener('pointerdown', touch, true); window.removeEventListener('keydown', touch, true); window.removeEventListener('focus', touch); });

  // The turn's own clock: starts when it starts running, stops when it ends.
  createEffect(on(input.running, (running, was) => {
    setStartedAt(running ? Date.now() : null); setLastActive(Date.now());
    if (running) { setFinished(false); clearTimeout(happy); return; }
    // A turn that ended well is celebrated for a moment; one that ended in an error is not.
    const last = input.items().at(-1);
    if (was && !(last?.kind === 'notice' && last.level === 'error')) { setFinished(true); clearTimeout(happy); happy = setTimeout(() => setFinished(false), HAPPY_MS); }
  }));
  // Typing keeps the "waiting" face alive only while the person keeps typing.
  createEffect(on(input.draftText, () => { setLastTyped(Date.now()); setLastActive(Date.now()); }, { defer: true }));

  const typingLong = createMemo(() => wordsAtLeast(input.draftText(), WAITING_WORDS));
  return createMemo<MascotSignals>(() => {
    const at = now(), started = startedAt(), remaining = remainingPercent(usageLimits(), at / 1000);
    return {
      listening: dictating(),
      typingLong: typingLong() && at - lastTyped() < TYPING_RECENT_MS,
      slow: started !== null && at - started >= SLOW_TURN_MS,
      usageLow: remaining !== null && remaining <= LOW_USAGE_PERCENT,
      justFinished: finished(),
      sleepy: !input.running() && (at - lastActive() >= SLEEP_AFTER_MS || (awaySince() !== null && at - awaySince()! >= AWAY_SLEEP_MS)),
    };
  });
}
