/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// A search circle that becomes the field, as one object. After Bencho's Seek (github.com/cabralorenzo/bencho,
// blocks/seek, MIT, Copyright (c) 2026 Lorenzo Cabra): a single box whose width is the state, sprung in JS; the lens
// never moves relative to the box; a press compresses it for a beat before it opens. Here the box is anchored to one
// end of its row and grows over what sits beside it, which fades as it is covered.

import { Show, createEffect, createSignal, on, onCleanup, onMount, type JSX } from 'solid-js';
import { playUiSound } from '@/lib/ui-sounds';
import './seek.css';

/** The closed circle, the size of the icon buttons around it. */
const SHUT = 32;
/** The lens, and the inset that centres it when shut and pads the field when open. */
const LENS = 16;
const INSET = (SHUT - LENS) / 2;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A value that springs toward its target. Frames, not milliseconds: the decay is raised to `dt`, so a dropped frame
 * loses the same energy as the frames it replaced. The loop stops once it settles.
 */
function createSpring(target: () => number, tune = 20) {
  const [at, setAt] = createSignal(target());
  let current = target(), velocity = 0, frame = 0;
  const k = 0.08 + (tune / 100) * 0.16, d = 0.62 + (tune / 100) * 0.2;
  createEffect(on(target, goal => {
    cancelAnimationFrame(frame);
    if (still()) { current = goal; velocity = 0; setAt(goal); return; }
    let previous = 0;
    const tick = (time: number) => {
      const dt = previous ? clamp((time - previous) / 16.67, 0, 2.5) : 1;
      previous = time;
      velocity += (goal - current) * k * dt;
      velocity *= Math.pow(d, dt);
      current += velocity * dt;
      if (Math.abs(goal - current) < 0.02 && Math.abs(velocity) < 0.02) { current = goal; velocity = 0; setAt(goal); frame = 0; return; }
      setAt(current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }));
  onCleanup(() => cancelAnimationFrame(frame));
  return at;
}

type SeekProps = {
  open: boolean;
  value: string;
  label: string;
  placeholder: string;
  /** Which end of the row the circle sits at; the box grows toward the other. */
  anchor?: 'left' | 'right';
  /** The corner when open; shut it is always a circle. */
  corner?: number;
  /** What sits beside the circle: it fades as the box grows over it. */
  under?: JSX.Element;
  onOpen: () => void;
  onInput: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  /** The field lost focus; the caller decides whether that closes it. */
  onAway?: () => void;
};

export function Seek(props: SeekProps) {
  let room!: HTMLDivElement, field!: HTMLInputElement;
  const [span, setSpan] = createSignal(SHUT);
  const [press, setPress] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [lean, setLean] = createSignal({ x: 0, y: 0 });
  let beat: number | undefined, rest: number | undefined;
  const left = () => props.anchor === 'left';

  onMount(() => {
    const observer = new ResizeObserver(() => setSpan(Math.max(SHUT, room.clientWidth)));
    observer.observe(room);
    onCleanup(() => { observer.disconnect(); clearTimeout(beat); clearTimeout(rest); });
  });

  const width = createSpring(() => props.open ? span() : SHUT);
  /** How far through the change, 0 shut and 1 open. */
  const progress = () => clamp((width() - SHUT) / Math.max(1, span() - SHUT), 0, 1);
  /** The corner eases from the circle's to the open one with the width, one number driving both. */
  const radius = () => SHUT / 2 + (Math.min(props.corner ?? SHUT / 2, SHUT / 2) - SHUT / 2) * progress();

  // Opening and closing are heard on the decision, not when the width settles.
  createEffect(on(() => props.open, (open, was) => {
    if (was === undefined) { if (open) requestAnimationFrame(() => field.focus()); return; }
    playUiSound(open ? 'wisp' : 'hush');
    if (open) requestAnimationFrame(() => field.focus());
  }));

  // The magnet: a few pixels toward a pointer that comes close, measured from the row, which never moves.
  // Off once open: a field that drifts while you aim at it is fighting you.
  createEffect(() => {
    if (props.open || still()) { setLean({ x: 0, y: 0 }); return; }
    let frame = 0, at = { x: 0, y: 0 };
    const publish = () => { frame = 0; setLean(at); };
    const read = (event: PointerEvent) => {
      const box = room.getBoundingClientRect();
      const centre = left() ? box.left + SHUT / 2 : box.right - SHUT / 2;
      const dx = event.clientX - centre, dy = event.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy), reach = 64;
      const pull = distance > reach ? 0 : (1 - distance / reach) ** 1.4 * 3;
      const next = { x: (dx / (distance || 1)) * pull, y: (dy / (distance || 1)) * pull };
      if (next.x === at.x && next.y === at.y) return;
      at = next;
      if (!frame) frame = requestAnimationFrame(publish);
    };
    document.addEventListener('pointermove', read, { passive: true });
    onCleanup(() => { document.removeEventListener('pointermove', read); cancelAnimationFrame(frame); });
  });

  // Compress, then open: a thing that yields before it moves reads as pushed.
  const start = () => {
    if (props.open) return;
    setPress(true);
    clearTimeout(beat);
    beat = window.setTimeout(() => { setPress(false); props.onOpen(); }, still() ? 0 : 90);
  };

  // One soft mark per burst of typing, not one per key.
  const typed = (value: string) => {
    props.onInput(value);
    if (!busy()) playUiSound('tick', 0.45);
    setBusy(true);
    clearTimeout(rest);
    rest = window.setTimeout(() => setBusy(false), 340);
  };

  return (
    <div ref={room} class="syka-seek-room" data-anchor={left() ? 'left' : 'right'}>
      <Show when={props.under}>
        <div class="syka-seek-under" style={{ opacity: 1 - progress(), visibility: progress() > 0.98 ? 'hidden' : undefined }}>{props.under}</div>
      </Show>
      <div
        class="syka-seek"
        data-open={props.open}
        data-press={press()}
        data-busy={busy()}
        style={{
          '--w': `${width().toFixed(2)}px`,
          '--r': `${radius().toFixed(2)}px`,
          '--say': clamp((progress() - 0.55) / 0.45, 0, 1).toFixed(3),
          '--lx': `${lean().x.toFixed(2)}px`,
          '--ly': `${lean().y.toFixed(2)}px`,
          '--inset': `${INSET}px`,
          '--lens': `${LENS}px`,
          '--shut': `${SHUT}px`,
        }}
      >
        <svg class="syka-seek-lens" viewBox="0 0 18 18" aria-hidden="true">
          <circle cx="7.6" cy="7.6" r="5.4" />
          <path d="M11.6 11.6 L15.4 15.4" />
        </svg>
        <input
          ref={field}
          class="syka-seek-field"
          type="search"
          value={props.value}
          placeholder={props.placeholder}
          aria-label={props.label}
          tabIndex={props.open ? 0 : -1}
          onInput={event => typed(event.currentTarget.value)}
          onKeyDown={event => props.onKeyDown?.(event)}
          onBlur={() => props.onAway?.()}
        />
        <Show when={props.open && props.value}>
          <button type="button" class="syka-seek-clear" aria-label="Borrar la búsqueda" onMouseDown={event => event.preventDefault()} onClick={() => { props.onInput(''); field.focus(); }}>
            <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 5l8 8M13 5l-8 8" /></svg>
          </button>
        </Show>
        <Show when={!props.open}>
          <button type="button" class="syka-seek-hit" aria-label={props.label} onClick={start} />
        </Show>
      </div>
    </div>
  );
}
