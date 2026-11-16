/*
 * Module Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/module-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Archivo -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Archivo
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Archivo", estilo, opciones);
var loadVariableFont = loadFont;
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/module-count/index.tsx
import { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var archivo = loadVariableFont("normal", { subsets: ["latin"] });
var THEMES = {
  dark: {
    bg: "#0E4D4A",
    ink: "#F4E9D8",
    accent: "#FF6B4A",
    second: "#FFC93C",
    grid: "rgba(244,233,216,0.14)"
  },
  light: {
    bg: "#F4E9D8",
    ink: "#0E4D4A",
    accent: "#FF6B4A",
    second: "#0E4D4A",
    grid: "rgba(14,77,74,0.16)"
  }
};
var GLYPHS = {
  "0": ["a#b", "#.#", "#.#", "#.#", "d#c"],
  "1": ["a#.", ".#.", ".#.", ".#.", "###"],
  "2": ["a#b", "..#", "a#c", "#..", "###"],
  "3": ["a#b", "..#", ".##", "..#", "d#c"],
  "4": ["#.#", "#.#", "d##", "..#", "..#"],
  "5": ["###", "#..", "##b", "..#", "d#c"],
  "6": ["a##", "#..", "##b", "#.#", "d#c"],
  "7": ["###", "..#", ".ac", ".#.", ".#."],
  "8": ["a#b", "#.#", "###", "#.#", "d#c"],
  "9": ["a#b", "#.#", "d##", "..#", "##c"],
  "+": ["...", ".#.", "###", ".#.", "..."],
  "-": ["...", "...", "###", "...", "..."],
  "×": ["...", "#.#", ".#.", "#.#", "..."],
  x: ["...", "#.#", ".#.", "#.#", "..."],
  "%": ["o.#", "..#", ".#.", "#..", "#.o"],
  k: ["#..", "#.a", "##c", "#.b", "#.#"],
  K: ["#..", "#.a", "##c", "#.b", "#.#"],
  M: ["##b##", "#.#.#", "#.#.#", "#...#", "#...#"],
  ".": [".", ".", ".", ".", "o"],
  ",": [".", ".", ".", ".", "c"],
  $: ["a##", "#..", "d#b", "..#", "##c"]
};
var ROWS = 5;
var BLANK3 = ["...", "...", "...", "...", "..."];
var RADII = {
  ".": [0, 0, 0, 0],
  "#": [0, 0, 0, 0],
  a: [1, 0, 0, 0],
  b: [0, 1, 0, 0],
  c: [0, 0, 1, 0],
  d: [0, 0, 0, 1],
  o: [0.5, 0.5, 0.5, 0.5]
};
var GAP = 0.09;
var GAP_LOCK = 0.045;
var FIT_W = 0.84;
var CAP_H = 0.46;
var TRACK_LABEL = -0.012;
var START = 10;
var FIRST_GAP = 4;
var LAST_GAP = 9;
var MORPH = 7;
var COL_DELAY = 0.7;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function glyph(ch) {
  if (!ch) return BLANK3;
  return GLYPHS[ch] ?? BLANK3;
}
function format(n) {
  return Math.round(n).toLocaleString("en-US");
}
function blankLike(cols) {
  return Array.from({ length: ROWS }, () => ".".repeat(cols));
}
function ModuleCount({
  value = 48,
  from = 0,
  prefix = "",
  suffix = "",
  label = "Scenes, every one snapped to a single grid",
  steps = 11,
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const bg = background ?? c.bg;
  const clear = bg === "transparent";
  const plan = useMemo(() => {
    const n = Math.max(1, Math.round(steps));
    const values = [];
    for (let k = 0; k <= n; k++) {
      const p = k / n;
      const eased = 1 - (1 - p) ** 2.4;
      const v = Math.round(from + (value - from) * eased);
      if (values.length === 0 || values[values.length - 1] !== v) {
        values.push(v);
      }
    }
    if (values[values.length - 1] !== Math.round(value)) {
      values.push(Math.round(value));
    }
    const finalNum = format(value);
    const finalStr = `${prefix}${finalNum}${suffix}`;
    const slots2 = Array.from(finalStr);
    const numStart = Array.from(prefix).length;
    const numLen = Array.from(finalNum).length;
    const strings2 = values.map((v, k) => {
      const num = Array.from(format(v));
      const arr = slots2.map(() => void 0);
      for (let i = 0; i < Array.from(prefix).length; i++) {
        arr[i] = slots2[i];
      }
      for (let j = 0; j < num.length && j < numLen; j++) {
        arr[numStart + numLen - 1 - j] = num[num.length - 1 - j];
      }
      if (k === values.length - 1) {
        for (let i = numStart + numLen; i < slots2.length; i++) {
          arr[i] = slots2[i];
        }
      }
      return arr;
    });
    const times2 = [];
    let at = START;
    const last = Math.max(1, values.length - 1);
    for (let k = 0; k < values.length; k++) {
      times2.push(at);
      const p = k / last;
      at += FIRST_GAP + (LAST_GAP - FIRST_GAP) * p ** 1.6;
    }
    const cols2 = slots2.map((ch) => glyph(ch)[0].length);
    return { strings: strings2, times: times2, slots: slots2, cols: cols2 };
  }, [value, from, prefix, suffix, steps]);
  const { strings, times, slots, cols } = plan;
  const lastStep = times[times.length - 1];
  const unitsW = cols.reduce((s2, n) => s2 + n * (1 + GAP), 0) + (1 + GAP) * Math.max(0, slots.length - 1) - GAP;
  const unitsH = ROWS + (ROWS - 1) * GAP;
  const s = Math.min(
    W * (W < H ? 0.84 : FIT_W) / unitsW,
    H * CAP_H / unitsH
  );
  const lock = interpolate(t, [lastStep + 4, lastStep + 22], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const gap = GAP + (GAP_LOCK - GAP) * lock;
  const slotX = [];
  let x = 0;
  for (let i = 0; i < slots.length; i++) {
    slotX.push(x);
    x += (cols[i] + 1) * (1 + gap) * s;
  }
  const boxW = x - (1 + 2 * gap) * s;
  const boxH = (ROWS + (ROWS - 1) * gap) * s;
  const visibleFrom = (k) => {
    const arr = strings[k];
    let first = arr.findIndex((ch) => ch !== void 0);
    if (first < 0) first = 0;
    let lastI = arr.length - 1;
    while (lastI > first && arr[lastI] === void 0) lastI--;
    const l = slotX[first];
    const r = slotX[lastI] + (cols[lastI] + (cols[lastI] - 1) * gap) * s;
    return (l + r) / 2;
  };
  let centre = visibleFrom(0);
  for (let k = 1; k < strings.length; k++) {
    const p = interpolate(t, [times[k], times[k] + MORPH + 4], [0, 1], {
      ...CLAMP,
      easing: EASE_IN_OUT
    });
    centre += (visibleFrom(k) - centre) * p;
  }
  const shiftX = boxW / 2 - centre;
  const intro = interpolate(t, [START - 8, START + 6], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const spot = accent ?? c.accent;
  const isFigure = (ch) => /[0-9.,]/.test(ch);
  const cells = [];
  let colIndex = 0;
  for (let i = 0; i < slots.length; i++) {
    const n = cols[i];
    for (let col = 0; col < n; col++) {
      const sweep = colIndex * COL_DELAY;
      colIndex++;
      for (let row = 0; row < ROWS; row++) {
        let k = 0;
        for (let q = 1; q < strings.length; q++) {
          if (t >= times[q] + sweep) k = q;
        }
        const codeAt = (q) => {
          const g = strings[q][i] === void 0 ? blankLike(n) : glyph(strings[q][i]);
          return g[row]?.[col] ?? ".";
        };
        const now = codeAt(k);
        const prev = k > 0 ? codeAt(k - 1) : ".";
        const p = k === 0 ? 1 : interpolate(
          t,
          [times[k] + sweep, times[k] + sweep + MORPH],
          [0, 1],
          {
            ...CLAMP,
            easing: EASE_OUT
          }
        );
        const onPrev = prev === "." ? 0 : 1;
        const onNow = now === "." ? 0 : 1;
        const pOn = onNow < onPrev ? Math.min(1, p * 2.6) : p;
        let on = onPrev + (onNow - onPrev) * pOn;
        if (k === 0) on = onNow * intro;
        if (on <= 1e-3) continue;
        const rp = RADII[prev === "." ? now : prev];
        const rn = RADII[now === "." ? prev : now];
        const r = rp.map((v, j) => (v + (rn[j] - v) * p) * s);
        const scale = 0.62 + 0.38 * on;
        const left = slotX[i] + col * (1 + gap) * s;
        const top = row * (1 + gap) * s;
        const enterLift = k === 0 ? (1 - intro) * s * 0.4 : 0;
        cells.push(
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left,
                top,
                width: s,
                height: s,
                borderRadius: `${r[0]}px ${r[1]}px ${r[2]}px ${r[3]}px`,
                background: isFigure(slots[i]) ? spot : c.second,
                opacity: on,
                transform: `translateY(${enterLift.toFixed(2)}px) scale(${scale.toFixed(4)})`
              }
            },
            `${i}-${col}-${row}`
          )
        );
      }
    }
  }
  const labelAt = lastStep - 6;
  const P = (1 + gap) * s;
  const boxTop = H / 2 - boxH / 2 - P * 0.5;
  const boxLeft = W / 2 - boxW / 2 + shiftX;
  const mod = (v) => (v % P + P) % P;
  const gx0 = mod(boxLeft - gap * s / 2);
  const gy0 = mod(boxTop - gap * s / 2);
  const portrait = H > W * 1.1;
  const M = Math.min(W, H) * 0.07;
  const labelLeft = gx0 + Math.ceil((M - gx0) / P) * P;
  const labelRows = 2;
  const labelTop = gy0 + Math.floor((H - M - gy0) / P) * P - labelRows * P;
  const labelSize = Math.min(
    Math.max(P * 0.4, H * 0.036),
    portrait ? W * 0.06 : H * 0.056
  );
  const labelCols = Math.max(
    4,
    Math.floor((portrait ? W * 0.84 : W * 0.42) / P)
  );
  const words = label ? label.split(" ") : [];
  const gridLine = Math.max(1, s * 0.016);
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: bg, overflow: "hidden" }, children: [
    clear ? null : /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(to right, ${c.grid} ${gridLine}px, transparent ${gridLine}px), linear-gradient(to bottom, ${c.grid} ${gridLine}px, transparent ${gridLine}px)`,
          backgroundSize: `${P}px ${P}px`,
          backgroundPosition: `${gx0 - gridLine / 2}px ${gy0 - gridLine / 2}px`,
          opacity: lock
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: boxLeft,
          top: boxTop,
          width: boxW,
          height: boxH
        },
        children: cells
      }
    ),
    label ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: labelLeft + P * 0.16,
          top: labelTop,
          height: labelRows * P,
          display: "flex",
          flexWrap: "wrap",
          alignContent: "flex-end",
          paddingBottom: P * 0.16,
          width: labelCols * P - P * 0.32,
          fontFamily: archivo.fontFamily,
          fontVariationSettings: '"wdth" 125, "wght" 450',
          fontSize: labelSize,
          lineHeight: 1.18,
          letterSpacing: `${TRACK_LABEL}em`,
          color: c.ink,
          textWrap: "balance"
        },
        children: words.map((w, k) => {
          const p = interpolate(
            t,
            [labelAt + k * 3, labelAt + k * 3 + 16],
            [0, 1],
            { ...CLAMP, easing: EASE_OUT }
          );
          return /* @__PURE__ */ jsxs(
            "span",
            {
              style: {
                display: "inline-block",
                whiteSpace: "pre",
                opacity: p,
                transform: `translateY(${((1 - p) * labelSize * 0.6).toFixed(2)}px)`
              },
              children: [
                w,
                k < words.length - 1 ? " " : ""
              ]
            },
            `${w}-${k}`
          );
        })
      }
    ) : null
  ] });
}
export {
  ModuleCount
};
