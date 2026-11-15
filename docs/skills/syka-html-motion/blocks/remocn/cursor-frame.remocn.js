/*
 * Cursor Frame: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/cursor-frame
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Geist
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Geist", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:GeistMono
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("GeistMono", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/cursor-frame/index.tsx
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
var face = loadFont("normal", { weights: ["400"], subsets: ["latin"] });
var mono = loadFont2("normal", { weights: ["500"], subsets: ["latin"] });
var THEMES = {
  light: { bg: "#FAFAF9", fg: "#0E0E0D", handle: "#FFFFFF" },
  dark: { bg: "#0A0A0A", fg: "#F2F2F0", handle: "#FFFFFF" }
};
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_DRAG = Easing.bezier(0.45, 0, 0.2, 1);
var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var ENTER = 0;
var ENTER_LEN = 24;
var PRESS = 25;
var DRAG = 28;
var DRAG_END = 70;
var GRAB = 80;
var RESIZE = 86;
var RESIZE_END = 134;
var RELEASE = 140;
var CLEAR = 150;
var RECENTRE = 148;
var RECENTRE_LEN = 36;
var WORD_IN = 12;
var LINE_HEIGHT = 1.1;
var WRAP_IN = 11;
var WRAP_SLIDE = 0.3;
function breakLines(m, boxW, lineH) {
  const pos = [];
  let x = 0;
  let line = 0;
  let maxW = 0;
  m.words.forEach((w, i) => {
    if (i > 0 && x + m.space + w > boxW + 0.5) {
      line++;
      x = 0;
    } else if (i > 0) {
      x += m.space;
    }
    pos.push({ x, y: line * lineH });
    x += w;
    maxW = Math.max(maxW, x);
  });
  return { pos, lines: line + 1, maxW };
}
function twoLineWidth(m) {
  let best = Number.POSITIVE_INFINITY;
  for (let k = 1; k < m.words.length; k++) {
    const a = m.words.slice(0, k);
    const b = m.words.slice(k);
    const wa = a.reduce((s, w) => s + w, 0) + (a.length - 1) * m.space;
    const wb = b.reduce((s, w) => s + w, 0) + (b.length - 1) * m.space;
    best = Math.min(best, Math.max(wa, wb));
  }
  return best;
}
function ArrowCursor({ size }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      viewBox: "-2 -2 20 30",
      width: size * 20 / 30,
      height: size,
      style: { display: "block", overflow: "visible" },
      "aria-hidden": true,
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d: "M0 0 L0 21.6 L5 16.9 L8.5 25.1 L12 23.6 L8.6 15.5 L15.4 15.5 Z",
          fill: "#000",
          stroke: "#fff",
          strokeWidth: 1.7,
          strokeLinejoin: "round",
          paintOrder: "stroke"
        }
      )
    }
  );
}
function ResizeCursor({ size }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      viewBox: "-15 -15 30 30",
      width: size,
      height: size,
      style: { display: "block", overflow: "visible" },
      "aria-hidden": true,
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d: "M-10.5 0 L-4.6 -5.9 L-4.6 -2.1 L4.6 -2.1 L4.6 -5.9 L10.5 0 L4.6 5.9 L4.6 2.1 L-4.6 2.1 L-4.6 5.9 Z",
          transform: "rotate(45)",
          fill: "#000",
          stroke: "#fff",
          strokeWidth: 1.7,
          strokeLinejoin: "round",
          paintOrder: "stroke"
        }
      )
    }
  );
}
function CursorFrame({
  title = "Launch videos, in code.",
  accent = "#3B5BFD",
  theme = "light",
  speed = 1
}) {
  const frame = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const t = THEMES[theme];
  const words = title.split(/\s+/).filter(Boolean);
  const u = width / 1280;
  const fontSize = Math.round(width * 0.068);
  const lineH = fontSize * LINE_HEIGHT;
  const wordRefs = useRef([]);
  const spaceRef = useRef(null);
  const [metrics, setMetrics] = useState(null);
  const [handle] = useState(() => delayRender("cursor-frame: measuring"));
  const released = useRef(false);
  useLayoutEffect(() => {
    let live = true;
    face.waitUntilDone().catch(() => void 0).then(() => document.fonts.ready).then(() => {
      if (!live) return;
      const space = spaceRef.current;
      if (space) {
        const next = {
          words: wordRefs.current.slice(0, words.length).map((el) => el?.offsetWidth ?? 0),
          space: space.offsetWidth
        };
        setMetrics(
          (prev) => prev && prev.space === next.space && prev.words.join() === next.words.join() ? prev : next
        );
      }
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [title, fontSize, handle]);
  const m = metrics ?? { words: words.map(() => 0), space: 0 };
  const wide = breakLines(m, Number.POSITIVE_INFINITY, lineH);
  const W1 = wide.maxW + fontSize * 0.04;
  const W2 = twoLineWidth(m) + fontSize * 0.04;
  const H1 = lineH;
  const x0 = width / 2 - W1 / 2;
  const y0 = height / 2 - H1 / 2;
  const dragX = (f) => interpolate(f, [DRAG, DRAG_END], [0, 1], { ...clamp, easing: EASE_DRAG });
  const dragY = (f) => interpolate(f, [DRAG, DRAG + 14], [0, 1], { ...clamp, easing: EASE_OUT });
  const boxW = (f) => f < RESIZE ? W1 * dragX(f) : interpolate(f, [RESIZE, RESIZE_END], [W1, W2], {
    ...clamp,
    easing: EASE_IN_OUT
  });
  const settleAt = (f) => {
    const start = breakLines(m, W1, lineH);
    const pos = start.pos.map((p) => ({
      ...p,
      vx: 0,
      wrap: -1e4,
      fromX: 0,
      fromY: 0
    }));
    let h = lineH * start.lines;
    let vh = 0;
    const w = 0.6;
    const wh = 0.6;
    const end = Math.min(f, RESIZE_END + 60);
    for (let s = RESIZE; s <= end; s++) {
      const target = breakLines(m, boxW(s), lineH);
      pos.forEach((p, i) => {
        const tp = target.pos[i] ?? p;
        if (Math.abs(tp.y - p.y) > 0.5) {
          p.wrap = s;
          p.fromX = p.x;
          p.fromY = p.y;
          p.x = tp.x;
          p.y = tp.y;
          p.vx = 0;
        }
        p.vx += (tp.x - p.x) * w * w - 2 * w * p.vx;
        p.x += p.vx;
      });
      vh += (target.lines * lineH - h) * wh * wh - 2 * wh * vh;
      h += vh;
    }
    return { pos, h };
  };
  const fA = Math.floor(frame);
  const a = settleAt(fA);
  const b = settleAt(fA + 1);
  const fr = frame - fA;
  const wordPos = a.pos.map((p, i) => {
    const q = b.pos[i];
    return q && q.wrap === p.wrap ? { ...p, x: p.x + (q.x - p.x) * fr } : p;
  });
  const settledH = a.h + (b.h - a.h) * fr;
  const fw = boxW(frame);
  const fh = frame < RESIZE ? H1 * dragY(frame) : settledH;
  const wordIn = wide.pos.map((p, i) => {
    const centre = p.x + (m.words[i] ?? 0) * 0.5;
    for (let f = DRAG; f <= DRAG_END; f++) if (boxW(f) >= centre) return f - 4;
    return DRAG_END;
  });
  const enter = interpolate(frame, [ENTER, ENTER + ENTER_LEN], [0, 1], {
    ...clamp,
    easing: EASE_IN_OUT
  });
  const leave = interpolate(frame, [RELEASE + 6, RELEASE + 34], [0, 1], {
    ...clamp,
    easing: EASE_IN_OUT
  });
  let cx = x0;
  let cy = y0;
  if (frame < DRAG) {
    cx = interpolate(enter, [0, 1], [x0 + width * 0.16, x0]);
    cy = interpolate(enter, [0, 1], [y0 + height * 0.2, y0]);
  } else {
    cx = x0 + fw;
    cy = y0 + fh;
  }
  cx += leave * width * 0.1;
  cy += leave * height * 0.12;
  const cursorOpacity = interpolate(frame, [ENTER, ENTER + 8], [0, 1], clamp) * interpolate(frame, [RELEASE + 14, RELEASE + 34], [1, 0], clamp);
  const press = interpolate(frame, [PRESS, PRESS + 3], [0, 1], clamp) - interpolate(frame, [DRAG_END, DRAG_END + 3], [0, 1], clamp) + interpolate(frame, [RESIZE - 3, RESIZE], [0, 1], clamp) - interpolate(frame, [RESIZE_END + 4, RESIZE_END + 7], [0, 1], clamp);
  const resizeIcon = interpolate(frame, [GRAB, GRAB + 3], [0, 1], clamp) - interpolate(frame, [RELEASE, RELEASE + 3], [0, 1], clamp);
  const cursorSize = 30 * u * (1 - press * 0.06);
  const chromeIn = interpolate(frame, [DRAG, DRAG + 4], [0, 1], clamp);
  const clear = interpolate(frame, [CLEAR, CLEAR + 14], [0, 1], {
    ...clamp,
    easing: EASE_OUT
  });
  const chrome = chromeIn * (1 - clear);
  const handlesIn = interpolate(frame, [DRAG + 2, DRAG + 12], [0, 1], {
    ...clamp,
    easing: EASE_OUT
  });
  const handleScale = (0.5 + 0.5 * handlesIn) * (1 - clear * 0.5);
  const re = interpolate(frame, [RECENTRE, RECENTRE + RECENTRE_LEN], [0, 1], {
    ...clamp,
    easing: EASE_IN_OUT
  });
  const finalH = breakLines(m, W2, lineH).lines * lineH;
  const shiftX = re * (W1 - W2) * 0.5;
  const shiftY = re * (H1 - finalH) * 0.5;
  const stroke = Math.max(1, 1.5 * u);
  const hs = 9 * u;
  const corners = [
    [0, 0],
    [fw, 0],
    [0, fh],
    [fw, fh]
  ];
  const badgeSize = 13 * u;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: t.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          visibility: "hidden",
          whiteSpace: "pre",
          fontFamily: face.fontFamily,
          fontSize,
          fontWeight: 400,
          letterSpacing: "-0.035em"
        },
        children: [
          words.map((w, i) => /* @__PURE__ */ jsx(
            "span",
            {
              ref: (el) => {
                wordRefs.current[i] = el;
              },
              style: { display: "inline-block" },
              children: w
            },
            i
          )),
          /* @__PURE__ */ jsx("span", { ref: spaceRef, style: { display: "inline-block" }, children: " " })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: x0 + shiftX,
          top: y0 + shiftY,
          width: 0,
          height: 0,
          opacity: metrics ? 1 : 0
        },
        children: [
          words.map((w, i) => {
            const p = interpolate(
              frame,
              [wordIn[i] ?? DRAG, (wordIn[i] ?? DRAG) + WORD_IN],
              [0, 1],
              { ...clamp, easing: EASE_OUT }
            );
            const pos = wordPos[i] ?? {
              x: 0,
              y: 0,
              wrap: -1e4,
              fromX: 0,
              fromY: 0
            };
            const wrapP = interpolate(
              frame,
              [pos.wrap + 4, pos.wrap + 4 + WRAP_IN],
              [0, 1],
              {
                ...clamp,
                easing: EASE_OUT
              }
            );
            const ghostP = interpolate(
              frame,
              [pos.wrap, pos.wrap + WRAP_IN],
              [0, 1],
              {
                ...clamp,
                easing: EASE_OUT
              }
            );
            const style = {
              position: "absolute",
              whiteSpace: "pre",
              fontFamily: face.fontFamily,
              fontSize,
              fontWeight: 400,
              letterSpacing: "-0.035em",
              lineHeight: LINE_HEIGHT,
              color: t.fg
            };
            const inP = p * wrapP;
            return /* @__PURE__ */ jsxs("span", { children: [
              ghostP < 1 ? /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    ...style,
                    left: pos.fromX + ghostP * fontSize * WRAP_SLIDE,
                    top: pos.fromY,
                    opacity: 1 - ghostP,
                    filter: `blur(${ghostP * 6}px)`
                  },
                  children: w
                }
              ) : null,
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    ...style,
                    left: pos.x,
                    top: pos.y,
                    opacity: inP,
                    filter: inP < 1 ? `blur(${(1 - inP) * 8}px)` : void 0,
                    transform: `translateY(${(1 - p) * fontSize * 0.12 - (1 - wrapP) * fontSize * 0.22}px)`
                  },
                  children: w
                }
              )
            ] }, i);
          }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: 0,
                top: 0,
                width: fw,
                height: fh,
                boxShadow: `inset 0 0 0 ${stroke}px ${accent}`,
                opacity: chrome
              }
            }
          ),
          corners.map(([hx, hy]) => /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: hx - hs / 2,
                top: hy - hs / 2,
                width: hs,
                height: hs,
                boxSizing: "border-box",
                background: t.handle,
                border: `${stroke}px solid ${accent}`,
                borderRadius: 1.5 * u,
                opacity: chrome * handlesIn,
                transform: `scale(${handleScale})`
              }
            },
            `${hx === 0 ? "l" : "r"}${hy === 0 ? "t" : "b"}`
          )),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: fw / 2,
                top: fh + 10 * u,
                transform: "translateX(-50%)",
                padding: `${3 * u}px ${6 * u}px`,
                borderRadius: 4 * u,
                background: accent,
                color: "#FFFFFF",
                fontFamily: mono.fontFamily,
                fontWeight: 500,
                fontSize: badgeSize,
                lineHeight: 1.2,
                letterSpacing: "0.01em",
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "pre",
                opacity: chrome * handlesIn
              },
              children: `${Math.round(fw)} × ${Math.round(fh)}`
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: cx + shiftX,
          top: cy + shiftY,
          opacity: metrics ? cursorOpacity : 0,
          filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.28))"
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: 0,
                top: 0,
                opacity: 1 - resizeIcon
              },
              children: /* @__PURE__ */ jsx(ArrowCursor, { size: cursorSize })
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: -cursorSize * 0.5,
                top: -cursorSize * 0.5,
                opacity: resizeIcon
              },
              children: /* @__PURE__ */ jsx(ResizeCursor, { size: cursorSize })
            }
          )
        ]
      }
    )
  ] });
}
export {
  CursorFrame
};
