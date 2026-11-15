/*
 * Keystroke: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/keystroke
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/keystroke/index.tsx
import { useMemo } from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var keystrokeDefaults = {
  platform: "mac",
  theme: "light",
  accent: "#0a84ff",
  x: 0.5,
  y: 0.86,
  size: 64,
  linger: 30,
  speed: 1
};
var keystrokeDefaultSteps = [
  { at: 20, keys: "mod+k" },
  { at: 78, keys: "g i" },
  { at: 114, keys: "shift+mod+p" }
];
var keystrokePalettes = {
  light: {
    cap: "#fcfcfb",
    edge: "#dfdfda",
    wall: "#cfcfca",
    ink: "#1d1d1f",
    separator: "#8e8e89",
    shadow: "rgba(20, 20, 16, 0.18)"
  },
  dark: {
    cap: "#38393e",
    edge: "#48494f",
    wall: "#1f2023",
    ink: "#f5f5f7",
    separator: "#9d9da4",
    shadow: "rgba(0, 0, 0, 0.5)"
  }
};
var PRESS = 3;
var PRESS_GAP = 3;
var RELEASE_GAP = 3;
var LEAD = 7;
var STAGGER = 1;
var BEAT = 2;
var HOLD = 8;
var RELEASE = 10;
var RELEASE_RISE = 3;
var RELEASE_TAPER = 6;
var RELEASE_DAMPING = 0.46;
var ENTER = 10;
var ENTER_RISE = 4;
var ENTER_TAPER = 7;
var ENTER_DAMPING = 0.65;
var FADE_IN = 4;
var SLIDE = 10;
var DIM = 6;
var DIM_OPACITY = 0.45;
var PUSH = 10;
var BRIEF = 18;
var EXIT = 8;
var TAIL = 14;
var MAX_FRAMES = 600;
var MIN_SIZE = 8;
var MAX_SIZE = 400;
var WALL = 0.16;
var TRAVEL = 0.12;
var RADIUS = 0.16;
var RISE = 0.42;
var KEY_GAP = 0.14;
var SEPARATOR = 0.95;
var CHAR_FONT = 0.4;
var WORD_FONT = 0.26;
var ICON_SIZE = 0.36;
var SEPARATOR_FONT = 0.25;
var WORD_CHAR = 0.6 * WORD_FONT;
var WORD_PAD = 0.24;
var WINDOWS_WORD = 1.25;
var SLOT_RISE = 1.09;
var SLOT_SCALE = 0.86;
var SLOT_OPACITY = 0.55;
var EXIT_DRIFT = 0.22;
var EXIT_SCALE = 0.04;
var SHADOW_Y = 0.07;
var SHADOW_Y_PRESSED = 0.02;
var SHADOW_BLUR = 0.11;
var SHADOW_BLUR_PRESSED = 0.03;
var GLIDE = Easing.bezier(0.33, 1, 0.68, 1);
var FONT_FAMILY = 'var(--font-geist-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Helvetica, Arial, sans-serif)';
var ICONS = {
  command: {
    box: "0 0 24 24",
    paths: [
      "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"
    ]
  },
  option: { box: "0 0 24 24", paths: ["M3 3h6l6 18h6", "M14 3h7"] },
  shift: {
    box: "0 0 24 24",
    paths: [
      "M9 19a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-6a1 1 0 0 1 1-1h3.293a.707.707 0 0 0 .5-1.207l-7.086-7.086a1 1 0 0 0-1.414 0l-7.086 7.086a.707.707 0 0 0 .5 1.207H8a1 1 0 0 1 1 1z"
    ]
  },
  control: { box: "0 0 24 24", paths: ["m18 15-6-6-6 6"] },
  return: {
    box: "0 0 24 24",
    paths: ["M20 4v7a4 4 0 0 1-4 4H4", "m9 10-5 5 5 5"]
  },
  delete: {
    box: "0 0 24 24",
    paths: [
      "M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z",
      "m12 9 6 6",
      "m18 9-6 6"
    ]
  },
  escape: {
    box: "0 0 24 24",
    paths: ["M2 8V2h6", "m2 2 10 10", "M12 2A10 10 0 1 1 2 12"]
  },
  tab: {
    box: "0 0 24 24",
    paths: ["M17 12H3", "m11 18 6-6-6-6", "M21 5v14"]
  },
  space: {
    box: "0 6 24 24",
    paths: ["M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1"]
  },
  capsLock: {
    box: "0 0 24 24",
    paths: [
      "M14 16a1 1 0 0 0 1-1v-2a1 1 0 0 1 1-1h3.293a.707.707 0 0 0 .5-1.207l-6.939-6.939a1.207 1.207 0 0 0-1.708 0l-6.94 6.94a.707.707 0 0 0 .5 1.206H8a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1z",
      "M9 20h6"
    ]
  },
  up: { box: "0 0 24 24", paths: ["m5 12 7-7 7 7", "M12 19V5"] },
  down: { box: "0 0 24 24", paths: ["M12 5v14", "m19 12-7 7-7-7"] },
  left: { box: "0 0 24 24", paths: ["m12 19-7-7 7-7", "M19 12H5"] },
  right: { box: "0 0 24 24", paths: ["M5 12h14", "m12 5 7 7-7 7"] }
};
var MODIFIERS = /* @__PURE__ */ new Map([
  ["fn", "fn"],
  ["ctrl", "ctrl"],
  ["control", "ctrl"],
  ["alt", "alt"],
  ["option", "alt"],
  ["opt", "alt"],
  ["shift", "shift"],
  ["cmd", "meta"],
  ["command", "meta"],
  ["meta", "meta"],
  ["win", "meta"],
  ["super", "meta"]
]);
var MODIFIER_ORDER = {
  mac: ["fn", "ctrl", "alt", "shift", "meta"],
  windows: ["fn", "meta", "ctrl", "alt", "shift"]
};
var MAC_MODIFIERS = {
  ctrl: { label: "Control", icon: "control", units: 1 },
  alt: { label: "Option", icon: "option", units: 1 },
  shift: { label: "Shift", icon: "shift", units: 1.5 },
  meta: { label: "Command", icon: "command", units: 1 }
};
var WINDOWS_MODIFIERS = {
  fn: "Fn",
  ctrl: "Ctrl",
  alt: "Alt",
  shift: "Shift",
  meta: "Win"
};
var NAMED = /* @__PURE__ */ new Map([
  ["enter", "enter"],
  ["return", "enter"],
  ["esc", "escape"],
  ["escape", "escape"],
  ["tab", "tab"],
  ["space", "space"],
  ["backspace", "backspace"],
  ["delete", "delete"],
  ["del", "delete"],
  ["capslock", "capsLock"],
  ["up", "up"],
  ["arrowup", "up"],
  ["down", "down"],
  ["arrowdown", "down"],
  ["left", "left"],
  ["arrowleft", "left"],
  ["right", "right"],
  ["arrowright", "right"],
  ["home", "home"],
  ["end", "end"],
  ["pageup", "pageUp"],
  ["pgup", "pageUp"],
  ["pagedown", "pageDown"],
  ["pgdn", "pageDown"]
]);
var CHARACTERS = /* @__PURE__ */ new Map([
  ["plus", "+"],
  ["minus", "-"],
  ["comma", ","],
  ["period", "."],
  ["slash", "/"],
  ["backslash", "\\"],
  ["semicolon", ";"],
  ["quote", "'"],
  ["backquote", "`"],
  ["bracketleft", "["],
  ["bracketright", "]"],
  ["equal", "="]
]);
var ARROWS = {
  up: { label: "Up Arrow", icon: "up", units: 1 },
  down: { label: "Down Arrow", icon: "down", units: 1 },
  left: { label: "Left Arrow", icon: "left", units: 1 },
  right: { label: "Right Arrow", icon: "right", units: 1 }
};
var NAMED_KEYS = {
  mac: {
    enter: { label: "Return", icon: "return", units: 1.5 },
    escape: { label: "Escape", icon: "escape", units: 1 },
    tab: { label: "Tab", icon: "tab", units: 1.25 },
    space: { label: "Space", icon: "space", units: 2.5 },
    backspace: { label: "Delete", icon: "delete", units: 1.25 },
    delete: { label: "Delete", icon: "delete", units: 1.25 },
    capsLock: { label: "Caps Lock", icon: "capsLock", units: 1.5 },
    ...ARROWS,
    home: { label: "Home", word: "home", units: 1 },
    end: { label: "End", word: "end", units: 1 },
    pageUp: { label: "Page Up", word: "page up", units: 1 },
    pageDown: { label: "Page Down", word: "page down", units: 1 }
  },
  windows: {
    enter: { label: "Enter", word: "Enter", units: WINDOWS_WORD },
    escape: { label: "Esc", word: "Esc", units: WINDOWS_WORD },
    tab: { label: "Tab", word: "Tab", units: WINDOWS_WORD },
    space: { label: "Space", word: "Space", units: 2.5 },
    backspace: { label: "Backspace", word: "Backspace", units: WINDOWS_WORD },
    delete: { label: "Delete", word: "Delete", units: WINDOWS_WORD },
    capsLock: { label: "Caps Lock", word: "Caps Lock", units: WINDOWS_WORD },
    ...ARROWS,
    home: { label: "Home", word: "Home", units: WINDOWS_WORD },
    end: { label: "End", word: "End", units: WINDOWS_WORD },
    pageUp: { label: "Page Up", word: "PgUp", units: WINDOWS_WORD },
    pageDown: { label: "Page Down", word: "PgDn", units: WINDOWS_WORD }
  }
};
var finite = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var within = (value, fallback, min, max) => clamp(finite(value, fallback), min, max);
var round = (value) => Math.round(value * 1e3) / 1e3 + 0;
var smoothstep = (value) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};
var fpsOf = (fps) => Math.max(1, finite(fps, 30));
var rateOf = (speed) => Math.max(0, finite(speed, keystrokeDefaults.speed));
var platformOf = (value) => value === "windows" ? value : "mac";
var themeOf = (value) => value === "dark" ? value : "light";
var accentOf = (value) => typeof value === "string" && value.trim() !== "" ? value.trim() : keystrokeDefaults.accent;
var modOf = (platform) => platform === "mac" ? "meta" : "ctrl";
function eased(frames, duration, curve) {
  if (Number.isNaN(frames) || frames <= 0) return 0;
  if (frames >= duration) return 1;
  return curve(frames / duration);
}
function settle(rise, damping, taper, end) {
  const frequency = (Math.PI - Math.acos(damping)) / rise;
  const ratio = damping / Math.sqrt(1 - damping ** 2);
  return (frames) => {
    if (Number.isNaN(frames) || frames <= 0) return 0;
    if (frames >= end) return 1;
    const phase = frequency * frames;
    const decay = Math.exp(-ratio * phase);
    const ring = decay * (Math.cos(phase) + ratio * Math.sin(phase));
    return 1 - ring * (1 - smoothstep((frames - taper) / (end - taper)));
  };
}
var riseCurve = settle(ENTER_RISE, ENTER_DAMPING, ENTER_TAPER, ENTER);
var releaseCurve = settle(
  RELEASE_RISE,
  RELEASE_DAMPING,
  RELEASE_TAPER,
  RELEASE
);
function getKeystrokePress(frames) {
  return eased(frames, PRESS, smoothstep);
}
function getKeystrokeRelease(frames) {
  return releaseCurve(frames);
}
function getKeystrokeRise(frames) {
  return riseCurve(frames);
}
function getKeystrokeDepth(time, timing) {
  if (Number.isNaN(time) || time <= timing.press) return 0;
  if (time < timing.release) return getKeystrokePress(time - timing.press);
  const bottom = getKeystrokePress(timing.release - timing.press);
  return bottom * (1 - getKeystrokeRelease(time - timing.release));
}
function getKeystrokeWordUnits(text, min = 1) {
  const raw = Array.from(text).length * WORD_CHAR + 2 * WORD_PAD;
  return Math.max(min, Math.ceil(raw * 4 - 1e-9) / 4);
}
function wordKey(name, label, text, platform, modifier, min = 1) {
  const floor = platform === "windows" ? Math.max(min, WINDOWS_WORD) : min;
  const units = getKeystrokeWordUnits(text, floor);
  return { name, label, legend: { kind: "word", text }, units, modifier };
}
function modifierKey(modifier, platform) {
  if (platform === "windows") {
    const word = WINDOWS_MODIFIERS[modifier];
    return wordKey(modifier, word, word, platform, true);
  }
  if (modifier === "fn") return wordKey("fn", "Fn", "fn", platform, true);
  const { label, icon, units } = MAC_MODIFIERS[modifier];
  return {
    name: modifier,
    label,
    legend: { kind: "icon", icon },
    units,
    modifier: true
  };
}
function namedKey(named, platform) {
  const spec = NAMED_KEYS[platform][named];
  if ("word" in spec) {
    return wordKey(named, spec.label, spec.word, platform, false, spec.units);
  }
  return {
    name: named,
    label: spec.label,
    legend: { kind: "icon", icon: spec.icon },
    units: spec.units,
    modifier: false
  };
}
function keyOf(part, platform) {
  const name = part.toLowerCase();
  const named = NAMED.get(name);
  if (named) return namedKey(named, platform);
  const character = CHARACTERS.get(name) ?? (Array.from(part).length === 1 ? part : void 0);
  if (character !== void 0) {
    const text2 = character.toUpperCase();
    return {
      name: character.toLowerCase(),
      label: text2,
      legend: { kind: "char", text: text2 },
      units: 1,
      modifier: false
    };
  }
  const fkey = /^f([1-9]|1\d|2[0-4])$/.exec(name);
  if (fkey) {
    const text2 = `F${fkey[1]}`;
    return wordKey(name, text2, text2, platform, false);
  }
  const text = `${part.charAt(0).toUpperCase()}${part.slice(1)}`;
  return wordKey(name, text, text, platform, false);
}
function splitChord(token) {
  const parts = token.split("+");
  const names = [];
  for (const [index, part] of parts.entries()) {
    if (part !== "") names.push(part);
    else if (index === parts.length - 1 && parts[index - 1] === "") {
      names.push("+");
    }
  }
  return names;
}
function parseChord(token, platform) {
  const held = /* @__PURE__ */ new Set();
  const keys = [];
  for (const part of splitChord(token)) {
    const name = part.toLowerCase();
    const modifier = name === "mod" ? modOf(platform) : MODIFIERS.get(name);
    if (modifier) held.add(modifier);
    else keys.push(keyOf(part, platform));
  }
  const modifiers = MODIFIER_ORDER[platform].filter((modifier) => held.has(modifier)).map((modifier) => modifierKey(modifier, platform));
  return [...modifiers, ...keys];
}
function parseKeystrokeKeys(keys, platform) {
  if (typeof keys !== "string") return [];
  const target = platformOf(platform);
  return keys.trim().split(/\s+/).filter((token) => token !== "").map((token) => parseChord(token, target)).filter((chord) => chord.length > 0);
}
function getKeystrokeLayout(chords) {
  const layout = { caps: [], separators: [], widths: [] };
  let cursor = 0;
  for (const [chord, keys] of chords.entries()) {
    if (chord > 0) {
      layout.separators.push({ chord, x: round(cursor), width: SEPARATOR });
      cursor += SEPARATOR;
    }
    for (const [index, key] of keys.entries()) {
      if (index > 0) cursor += KEY_GAP;
      layout.caps.push({ chord, index, x: round(cursor), width: key.units });
      cursor += key.units;
    }
    layout.widths.push(round(cursor));
  }
  return layout;
}
function schedule(chords, hold) {
  const timing = [];
  let enter = 0;
  for (const chord of chords) {
    const last = chord.length - 1;
    const fire = enter + LEAD + PRESS_GAP * last + PRESS;
    const keys = chord.map((_, index) => ({
      press: fire - PRESS - PRESS_GAP * (last - index),
      release: fire + hold + RELEASE_GAP * (last - index)
    }));
    timing.push({ enter, fire, keys });
    enter = fire + hold + RELEASE_GAP * last + BEAT;
  }
  return timing;
}
function getKeystrokeLeadIn(keys, hold = HOLD) {
  const chords = parseKeystrokeKeys(keys);
  if (chords.length === 0) return 0;
  const timing = schedule(chords, within(hold, HOLD, 0, MAX_FRAMES));
  return timing[timing.length - 1].fire - timing[0].enter;
}
function getKeystrokeTimeline(options = {}) {
  const platform = platformOf(options.platform);
  const scale = 30 / fpsOf(options.fps);
  const lingerFrames = within(
    options.linger,
    keystrokeDefaults.linger,
    0,
    MAX_FRAMES
  );
  const linger = lingerFrames * scale;
  const steps = options.steps ?? keystrokeDefaultSteps;
  const drafts = [];
  for (const [step, entry] of steps.entries()) {
    if (typeof entry.at !== "number" || !Number.isFinite(entry.at)) continue;
    const chords = parseKeystrokeKeys(entry.keys, platform);
    if (chords.length === 0) continue;
    const at = entry.at * scale;
    const hold = within(entry.hold, HOLD, 0, MAX_FRAMES) * scale;
    const planned = schedule(chords, hold);
    const offset = at - planned[planned.length - 1].fire;
    const timing = planned.map((chord) => ({
      enter: round(chord.enter + offset),
      fire: round(chord.fire + offset),
      keys: chord.keys.map((key) => ({
        press: round(key.press + offset),
        release: round(key.release + offset)
      }))
    }));
    const releases = timing.flatMap(
      (chord) => chord.keys.map((key) => key.release)
    );
    drafts.push({
      step,
      keys: entry.keys,
      chords,
      timing,
      at: round(at),
      hold: round(hold),
      enter: timing[0].enter,
      lastRelease: Math.max(...releases)
    });
  }
  drafts.sort((a, b) => a.enter - b.enter || a.at - b.at || a.step - b.step);
  const groups = drafts.map((draft, index) => {
    const pushes = [];
    let exit = Math.max(draft.enter, draft.lastRelease + linger);
    for (const newer of drafts.slice(index + 1)) {
      if (newer.enter >= exit + EXIT) break;
      const at = Math.max(newer.enter, draft.enter);
      const brief = Math.max(at, draft.lastRelease) + BRIEF;
      pushes.push(at);
      exit = Math.min(exit, pushes.length === 1 ? brief : at);
      if (pushes.length === 2) break;
    }
    exit = round(Math.max(exit, draft.enter));
    const label = draft.chords.map((chord) => chord.map((key) => key.label).join(" ")).join(" then ");
    return {
      ...draft,
      index,
      label,
      layout: getKeystrokeLayout(draft.chords),
      pushes,
      exit,
      end: round(exit + EXIT)
    };
  });
  const end = groups.reduce((latest, group) => Math.max(latest, group.end), 0);
  return { platform, linger: round(linger), groups, end };
}
var keystrokeLength = getKeystrokeTimeline().end;
function getKeystrokeDuration(options = {}) {
  const fps = fpsOf(options.fps);
  const rate = rateOf(options.speed);
  const { end } = getKeystrokeTimeline(options);
  const motion = rate === 0 ? 0 : end * fps / 30 / rate;
  return Math.ceil(round(motion)) + Math.round(TAIL * fps / 30);
}
function getKeystrokeTime(frame, options = {}) {
  const elapsed = Math.max(0, finite(frame, 0));
  return elapsed * rateOf(options.speed) * 30 / fpsOf(options.fps);
}
function getKeystrokeMetrics(size, unit = 1) {
  return {
    size: round(size),
    height: round(size),
    wall: round(size * WALL),
    travel: round(size * TRAVEL),
    keytop: round(size * (1 - WALL)),
    radius: round(size * RADIUS),
    rise: round(size * RISE),
    border: round(Math.max(1, unit)),
    charFont: round(size * CHAR_FONT),
    wordFont: round(size * WORD_FONT),
    icon: round(size * ICON_SIZE),
    separatorFont: round(size * SEPARATOR_FONT)
  };
}
function legendColor(ink, accent, amount) {
  const share = Math.floor(clamp(amount, 0, 1) * 100);
  if (share <= 0) return ink;
  if (share >= 100) return accent;
  return `color-mix(in srgb, ${accent} ${share}%, ${ink})`;
}
function fadeIn(frames) {
  return eased(frames, FADE_IN, (t) => 1 - (1 - t) ** 2);
}
function groupState(group, time, metrics, palette, accent) {
  const { size } = metrics;
  const slot = group.pushes.reduce(
    (sum, at) => sum + eased(time - at, PUSH, GLIDE),
    0
  );
  const leaving = clamp((time - group.exit) / EXIT, 0, 1);
  const pushedAway = group.pushes.some((at) => at <= group.exit);
  const drift = (pushedAway ? -1 : 1) * EXIT_DRIFT * size * leaving ** 3;
  const dimmed = 1 - (1 - SLOT_OPACITY) * Math.min(1, slot);
  const last = group.chords.length - 1;
  let visible = group.layout.widths[0];
  for (let chord = 1; chord <= last; chord++) {
    const added = group.layout.widths[chord] - group.layout.widths[chord - 1];
    visible += added * eased(time - group.timing[chord].enter, SLIDE, GLIDE);
  }
  const left = -visible / 2;
  const caps = group.layout.caps.flatMap((cap) => {
    const timing = group.timing[cap.chord];
    const enter = timing.enter + cap.index * STAGGER;
    if (time <= enter) return [];
    const key = group.chords[cap.chord][cap.index];
    const depth = getKeystrokeDepth(time, timing.keys[cap.index]);
    const landing = group.timing.at(cap.chord + 1)?.fire ?? Number.POSITIVE_INFINITY;
    const dim = smoothstep((time - (landing - DIM)) / DIM);
    const lean = clamp(depth, -1, 1);
    const shadowY = SHADOW_Y - (SHADOW_Y - SHADOW_Y_PRESSED) * lean;
    const shadowBlur = SHADOW_BLUR - (SHADOW_BLUR - SHADOW_BLUR_PRESSED) * lean;
    return [
      {
        id: `${cap.chord}-${cap.index}`,
        chord: cap.chord,
        index: cap.index,
        key,
        x: round((left + cap.x) * size),
        y: round((1 - getKeystrokeRise(time - enter)) * metrics.rise),
        width: round(cap.width * size),
        opacity: round(fadeIn(time - enter) * (1 - (1 - DIM_OPACITY) * dim)),
        depth: round(depth),
        lift: round(depth * metrics.travel),
        wall: round(metrics.wall - depth * metrics.travel),
        shadowY: round(shadowY * size),
        shadowBlur: round(shadowBlur * size),
        color: legendColor(palette.ink, accent, clamp(depth, 0, 1))
      }
    ];
  });
  const separators = group.layout.separators.flatMap((separator) => {
    const enter = group.timing[separator.chord].enter;
    if (time <= enter) return [];
    return [
      {
        id: `then-${separator.chord}`,
        chord: separator.chord,
        x: round((left + separator.x) * size),
        y: round((1 - getKeystrokeRise(time - enter)) * metrics.rise),
        width: round(separator.width * size),
        opacity: round(fadeIn(time - enter))
      }
    ];
  });
  return {
    id: `${group.step}`,
    index: group.index,
    step: group.step,
    keys: group.keys,
    label: group.label,
    slot: round(slot),
    width: round(visible * size),
    y: round(-slot * SLOT_RISE * size + drift),
    scale: round((1 - (1 - SLOT_SCALE) * slot) * (1 - EXIT_SCALE * leaving)),
    opacity: round(dimmed * (1 - leaving ** 2)),
    caps,
    separators
  };
}
function getKeystrokeState(frame, options = {}, timeline = getKeystrokeTimeline(options)) {
  const width = Math.max(1, finite(options.width, 1280));
  const height = Math.max(1, finite(options.height, 720));
  const unit = height / 720;
  const reference = within(
    options.size,
    keystrokeDefaults.size,
    MIN_SIZE,
    MAX_SIZE
  );
  const metrics = getKeystrokeMetrics(reference * unit, unit);
  const time = getKeystrokeTime(frame, options);
  const x = finite(options.x, keystrokeDefaults.x);
  const y = finite(options.y, keystrokeDefaults.y);
  const theme = themeOf(options.theme);
  const palette = keystrokePalettes[theme];
  const accent = accentOf(options.accent);
  const groups = timeline.groups.filter((group) => time > group.enter && time < group.end).map((group) => groupState(group, time, metrics, palette, accent));
  return {
    width,
    height,
    unit,
    time: round(time),
    x,
    y,
    originX: round(x * width),
    originY: round(y * height),
    theme,
    palette,
    accent,
    metrics,
    groups
  };
}
function Legend({
  legend,
  metrics
}) {
  if (legend.kind === "icon") {
    const icon = ICONS[legend.icon];
    return /* @__PURE__ */ jsx(
      "svg",
      {
        width: metrics.icon,
        height: metrics.icon,
        viewBox: icon.box,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
        style: { display: "block" },
        children: icon.paths.map((d) => /* @__PURE__ */ jsx("path", { d }, d))
      }
    );
  }
  const fontSize = legend.kind === "word" ? metrics.wordFont : metrics.charFont;
  return /* @__PURE__ */ jsx(
    "span",
    {
      style: { fontSize, fontWeight: 500, lineHeight: 1, whiteSpace: "nowrap" },
      children: legend.text
    }
  );
}
function Keystroke({
  steps = keystrokeDefaultSteps,
  platform = keystrokeDefaults.platform,
  theme = keystrokeDefaults.theme,
  accent = keystrokeDefaults.accent,
  x = keystrokeDefaults.x,
  y = keystrokeDefaults.y,
  size = keystrokeDefaults.size,
  linger = keystrokeDefaults.linger,
  speed = keystrokeDefaults.speed,
  className
}) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const timeline = useMemo(
    () => getKeystrokeTimeline({ steps, platform, linger, fps }),
    [steps, platform, linger, fps]
  );
  const state = getKeystrokeState(
    frame,
    { width, height, fps, theme, accent, x, y, size, speed },
    timeline
  );
  const { metrics, palette } = state;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        fontFamily: FONT_FAMILY
      },
      children: state.groups.map((group) => /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            left: `${state.x * 100}%`,
            top: `${state.y * 100}%`,
            width: 0,
            height: 0,
            opacity: group.opacity,
            transform: `translateY(${group.y}px) scale(${group.scale})`,
            transformOrigin: "0 0"
          },
          children: [
            group.separators.map((separator) => /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  left: separator.x,
                  top: separator.y - metrics.height / 2,
                  width: separator.width,
                  height: metrics.keytop,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: separator.opacity,
                  color: palette.separator,
                  fontSize: metrics.separatorFont,
                  fontWeight: 500,
                  lineHeight: 1,
                  whiteSpace: "nowrap"
                },
                children: "then"
              },
              separator.id
            )),
            group.caps.map((cap) => /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: cap.x,
                  top: cap.y - metrics.height / 2,
                  width: cap.width,
                  height: metrics.height,
                  opacity: cap.opacity
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: metrics.travel,
                        bottom: 0,
                        borderRadius: metrics.radius,
                        background: palette.wall,
                        boxShadow: `0 ${cap.shadowY}px ${cap.shadowBlur}px ${palette.shadow}`
                      }
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: 0,
                        height: metrics.keytop,
                        boxSizing: "border-box",
                        borderRadius: metrics.radius,
                        border: `${metrics.border}px solid ${palette.edge}`,
                        background: palette.cap,
                        color: cap.color,
                        transform: `translateY(${cap.lift}px)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      },
                      children: /* @__PURE__ */ jsx(Legend, { legend: cap.key.legend, metrics })
                    }
                  )
                ]
              },
              cap.id
            ))
          ]
        },
        group.id
      ))
    }
  );
}
export {
  Keystroke,
  getKeystrokeDepth,
  getKeystrokeDuration,
  getKeystrokeLayout,
  getKeystrokeLeadIn,
  getKeystrokeMetrics,
  getKeystrokePress,
  getKeystrokeRelease,
  getKeystrokeRise,
  getKeystrokeState,
  getKeystrokeTime,
  getKeystrokeTimeline,
  getKeystrokeWordUnits,
  keystrokeDefaultSteps,
  keystrokeDefaults,
  keystrokeLength,
  keystrokePalettes,
  parseKeystrokeKeys
};
