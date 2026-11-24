/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// Short interface sounds synthesised with Web Audio: no files. The notes and the scheduling are Bencho's
// (github.com/cabralorenzo/bencho, sounds/sounds.ts, MIT, Copyright (c) 2026 Lorenzo Cabra); only the sounds
// Syka uses are kept here.

type Note = { hz: number; to?: number; ms: number; gain?: number; wave?: OscillatorType; cut?: number; atk?: number };

const SOUNDS = {
  /* Wisp: a short rise, for something opening. */
  wisp: [{ hz: 660, to: 720, ms: 38, gain: 0.028, wave: "sine" }],
  /* Hush: a short fall, for something closing. */
  hush: [{ hz: 330, to: 247, ms: 88, gain: 0.03, wave: "sine", cut: 720, atk: 8 }],
  /* Tick: one soft mark, for a burst of typing. */
  tick: [{ hz: 196, to: 130, ms: 150, gain: 0.07, wave: "sine", cut: 900 }],
} satisfies Record<string, Note[]>;

export type UiSound = keyof typeof SOUNDS;

/** Off when the person turned interface sounds off. */
const SOUNDS_KEY = "syka.ui-sounds";
const muted = () => { try { return localStorage.getItem(SOUNDS_KEY) === "off"; } catch { return false; } };

let context: AudioContext | null = null;

/** Plays a sound now. Browsers only allow audio after a gesture, so call it from a click or a key. */
export function playUiSound(name: UiSound, volume = 1): void {
  if (typeof window === "undefined" || muted()) return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume();
    const when = context.currentTime + 0.005;
    for (const note of SOUNDS[name] as readonly Note[]) {
      const end = when + note.ms / 1000;
      const oscillator = context.createOscillator();
      oscillator.type = note.wave ?? "sine";
      oscillator.frequency.setValueAtTime(note.hz, when);
      if (note.to) oscillator.frequency.exponentialRampToValueAtTime(note.to, end);
      // Nothing starts at full gain: that would click.
      const gain = context.createGain();
      const attack = Math.min((note.atk ?? 4) / 1000, (note.ms / 1000) * 0.6);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime((note.gain ?? 0.05) * volume, when + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      let tail: AudioNode = oscillator;
      if (note.cut) {
        const filter = context.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = note.cut;
        oscillator.connect(filter);
        tail = filter;
      }
      tail.connect(gain).connect(context.destination);
      oscillator.start(when);
      oscillator.stop(end + 0.02);
    }
  } catch { /* No audio device: the interface works the same in silence. */ }
}
