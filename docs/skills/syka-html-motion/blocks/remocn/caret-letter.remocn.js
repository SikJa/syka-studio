/*
 * Caret Letter: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caret-letter
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (InterTight -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:InterTight
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("InterTight", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/caret-letter/index.tsx
import { useLayoutEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var face = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var THEMES = {
  light: { bg: "#FAFAF9", fg: "#0E0E0D", muted: "#8C8C88" },
  dark: { bg: "#0A0A0A", fg: "#F2F2F0", muted: "#7C7C79" }
};
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_TYPE = Easing.bezier(0.4, 0, 0.3, 1);
var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var CARET_IN = 0;
var TYPE = 46;
var TYPE_LEN = 46;
var LETTER_LEN = 16;
var SLIDE = 110;
var SLIDE_LEN = 26;
var OPEN = 118;
var OPEN_LEN = 24;
var MORPH = 134;
var MORPH_LEN = 16;
var SUB = 150;
var CARET_W = 0.02;
var CARET_UP = 0.98;
var CARET_DOWN = 0.22;
var LINE_HEIGHT = 1.2;
function measureInk(char, font, fontSize) {
  const k = 4;
  const size = fontSize * k;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(size * 2);
  canvas.height = Math.ceil(size * 2);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const ox = Math.round(size * 0.5);
  const by = Math.round(size * 1.3);
  ctx.font = font.replace("{size}", `${size}px`);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#000";
  ctx.fillText(char, ox, by);
  const { data, width, height } = ctx.getImageData(
    0,
    0,
    canvas.width,
    canvas.height
  );
  let left = width;
  let right = 0;
  let top = height;
  let bottom = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 127) {
        if (x < left) left = x;
        if (x + 1 > right) right = x + 1;
        if (y < top) top = y;
        if (y + 1 > bottom) bottom = y + 1;
      }
    }
  }
  if (right <= left) return null;
  return {
    left: (left - ox) / k,
    right: (right - ox) / k,
    top: (top - by) / k,
    bottom: (bottom - by) / k
  };
}
function sameLayout(a, b) {
  return a !== null && a.full.join() === b.full.join() && a.typed.join() === b.typed.join() && a.baseline === b.baseline && a.stem.left === b.stem.left;
}
function CaretLetter({
  word = "launch",
  stemIndex = 0,
  subline = "Animated components for your next release.",
  accent = "#3B5BFD",
  theme = "light",
  speed = 1
}) {
  const frame = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const t = THEMES[theme];
  const letters = Array.from(word);
  const stem = Math.max(0, Math.min(letters.length - 1, stemIndex));
  const typedLetters = letters.filter((_, i) => i !== stem);
  const fontSize = Math.round(width * 0.15);
  const subSize = Math.round(width * 0.0165);
  const textStyle = {
    fontFamily: face.fontFamily,
    fontSize,
    fontWeight: 300,
    letterSpacing: "-0.035em",
    lineHeight: LINE_HEIGHT,
    whiteSpace: "pre"
  };
  const fullRef = useRef(null);
  const typedRef = useRef(null);
  const baseRef = useRef(null);
  const [layout, setLayout] = useState(null);
  const [handle] = useState(() => delayRender("caret-letter: measuring"));
  const released = useRef(false);
  useLayoutEffect(() => {
    let live = true;
    face.waitUntilDone().catch(() => void 0).then(() => document.fonts.ready).then(() => {
      if (!live) return;
      const fullRow = fullRef.current;
      const typedRow = typedRef.current;
      const base = baseRef.current;
      if (fullRow && typedRow && base) {
        const origins = (row) => {
          const r = row.getBoundingClientRect();
          const scale = r.width / row.offsetWidth || 1;
          const spans = Array.from(row.querySelectorAll("[data-l]"));
          return {
            xs: spans.map(
              (el) => (el.getBoundingClientRect().left - r.left) / scale
            ),
            w: row.offsetWidth
          };
        };
        const f = origins(fullRow);
        const ty = origins(typedRow);
        const family = face.fontFamily.includes('"') ? face.fontFamily : `"${face.fontFamily}"`;
        const ink2 = measureInk(
          letters[stem] ?? "l",
          `300 {size} ${family}`,
          fontSize
        ) ?? {
          left: fontSize * 0.06,
          right: fontSize * 0.12,
          top: -fontSize * 0.74,
          bottom: 0
        };
        const next = {
          full: f.xs,
          typed: ty.xs,
          fullW: f.w,
          typedW: ty.w,
          baseline: base.offsetTop,
          rowH: fullRow.offsetHeight,
          stem: ink2
        };
        setLayout((prev) => sameLayout(prev, next) ? prev : next);
      }
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [word, stem, fontSize, handle]);
  const L = layout;
  const gap = fontSize * 0.05;
  const typedEnd = (L?.typedW ?? 0) + gap * 0.4;
  const typeX = (f) => interpolate(f, [TYPE, TYPE + TYPE_LEN], [0, typedEnd], {
    ...clamp,
    easing: EASE_TYPE
  });
  const typedRight = (j) => j + 1 < typedLetters.length ? L?.typed[j + 1] ?? 0 : L?.typedW ?? 0;
  const letterIn = typedLetters.map((_, j) => {
    const left2 = L?.typed[j] ?? 0;
    const edge = typedRight(j) - (typedRight(j) - left2) * 0.1;
    for (let f = TYPE; f <= TYPE + TYPE_LEN; f++)
      if (typeX(f) >= edge) return f - 2;
    return TYPE + TYPE_LEN;
  });
  const slide = interpolate(frame, [SLIDE, SLIDE + SLIDE_LEN], [0, 1], {
    ...clamp,
    easing: EASE_IN_OUT
  });
  const open = interpolate(frame, [OPEN, OPEN + OPEN_LEN], [0, 1], {
    ...clamp,
    easing: EASE_IN_OUT
  });
  const morph = interpolate(frame, [MORPH, MORPH + MORPH_LEN], [0, 1], {
    ...clamp,
    easing: EASE_OUT
  });
  const ink = L?.stem ?? { left: 0, right: 0, top: 0, bottom: 0 };
  const stemOrigin = L?.full[stem] ?? 0;
  const stemCx = stemOrigin + (ink.left + ink.right) / 2;
  const caretHome = stem < typedLetters.length ? interpolate(open, [0, 1], [L?.typed[stem] ?? 0, stemCx]) : stemCx;
  const caretX = frame < SLIDE ? typeX(frame) : interpolate(slide, [0, 1], [typedEnd, caretHome]);
  const typingCentre = typeX(frame) / 2;
  const fullCentre = (L?.fullW ?? 0) / 2;
  const centre = interpolate(slide, [0, 1], [typingCentre, fullCentre]);
  const blinkAt = (f, from, to) => {
    if (f < from || f > to) return 1;
    const u = (f - from) % 24;
    if (u < 13) return 1;
    if (u < 16) return 1 - (u - 13) / 3;
    if (u < 21) return 0;
    return (u - 21) / 3;
  };
  const caretIn = interpolate(frame, [CARET_IN, CARET_IN + 10], [0, 1], {
    ...clamp,
    easing: EASE_OUT
  });
  const blink = frame < TYPE ? blinkAt(frame, 8, TYPE - 4) : blinkAt(frame, TYPE + TYPE_LEN + 2, SLIDE - 2);
  const baseline = L?.baseline ?? 0;
  const caretW = interpolate(
    morph,
    [0, 1],
    [fontSize * CARET_W, ink.right - ink.left]
  );
  const caretTop = interpolate(
    morph,
    [0, 1],
    [baseline - fontSize * CARET_UP, baseline + ink.top]
  );
  const caretBottom = interpolate(
    morph,
    [0, 1],
    [baseline + fontSize * CARET_DOWN, baseline + ink.bottom]
  );
  const subP = interpolate(frame, [SUB, SUB + 30], [0, 1], {
    ...clamp,
    easing: EASE_OUT
  });
  const rowH = L?.rowH ?? fontSize * LINE_HEIGHT;
  const left = width / 2 - centre;
  const top = height / 2 - rowH / 2 - height * 0.035;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: t.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs("div", { style: { position: "absolute", visibility: "hidden", top: 0 }, children: [
      /* @__PURE__ */ jsxs("div", { ref: fullRef, style: { ...textStyle, display: "inline-block" }, children: [
        letters.map((ch, i) => /* @__PURE__ */ jsx("span", { "data-l": "", children: ch }, i)),
        /* @__PURE__ */ jsx(
          "span",
          {
            ref: baseRef,
            style: { display: "inline-block", width: 0, height: 0 }
          }
        )
      ] }),
      /* @__PURE__ */ jsx("br", {}),
      /* @__PURE__ */ jsx("div", { ref: typedRef, style: { ...textStyle, display: "inline-block" }, children: typedLetters.map((ch, i) => /* @__PURE__ */ jsx("span", { "data-l": "", children: ch }, i)) })
    ] }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left,
          top,
          width: 0,
          height: rowH,
          opacity: L ? 1 : 0
        },
        children: [
          typedLetters.map((ch, j) => {
            const p = interpolate(
              frame,
              [letterIn[j] ?? TYPE, (letterIn[j] ?? TYPE) + LETTER_LEN],
              [0, 1],
              { ...clamp, easing: EASE_OUT }
            );
            const fullIndex = j < stem ? j : j + 1;
            const x = interpolate(
              open,
              [0, 1],
              [L?.typed[j] ?? 0, L?.full[fullIndex] ?? 0]
            );
            return /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  ...textStyle,
                  position: "absolute",
                  left: x,
                  top: 0,
                  color: t.fg,
                  opacity: p,
                  filter: p < 1 ? `blur(${(1 - p) * 8}px)` : void 0,
                  transformOrigin: `0px ${baseline}px`,
                  transform: `scale(${0.6 + 0.4 * p})`
                },
                children: ch
              },
              j
            );
          }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: caretX - caretW / 2,
                top: caretTop,
                width: caretW,
                height: caretBottom - caretTop,
                background: accent,
                borderRadius: interpolate(morph, [0, 1], [caretW / 2, 0]),
                opacity: caretIn * blink
              }
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: (L?.fullW ?? 0) / 2,
                top: rowH + fontSize * 0.02,
                transform: `translate(-50%, ${(1 - subP) * 12}px)`,
                whiteSpace: "nowrap",
                fontFamily: face.fontFamily,
                fontWeight: 400,
                fontSize: subSize,
                letterSpacing: "-0.005em",
                lineHeight: 1.4,
                color: t.muted,
                opacity: subP,
                filter: `blur(${(1 - subP) * 8}px)`
              },
              children: subline
            }
          )
        ]
      }
    )
  ] });
}
export {
  CaretLetter
};
