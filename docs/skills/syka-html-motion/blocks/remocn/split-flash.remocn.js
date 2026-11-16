/*
 * Split Flash: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/split-flash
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

// ../references/remocn/registry/remocn/split-flash/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: display } = loadFont("normal", {
  weights: ["500"],
  subsets: ["latin"]
});
var { fontFamily: mono } = loadFont2("normal", {
  weights: ["500"],
  subsets: ["latin"]
});
var DIGIT = 0.612;
var COLON = 0.302;
var DOT = 0.213;
var OTHER = 0.55;
var CAP = 0.71;
var TRACK = -0.028;
var DIGIT_LSB = [38, 98, 51, 42, 30, 45, 47, 51, 32, 47];
var DIGIT_RSB = [38, 98, 49, 41, 29, 44, 46, 51, 32, 46];
var RUN = 42;
var GROW_LEN = 2;
var BLINK_AT = 4;
var BLINK_LEN = 2;
var DELTA_AT = 8;
var DELTA_LEN = 9;
var PUSH = Easing.bezier(0.45, 0, 0.8, 0.5);
var DROP = Easing.bezier(0.2, 0.85, 0.3, 1);
var GROW = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var VOID = ["#C9B6FF", "#7B4DFF", "#2C1670"];
var THEMES = {
  dark: {
    stage: "#0A0A0B",
    ink: "#F3F2EF",
    dim: "#77767C",
    line: "#1C1C20",
    flash: VOID[0]
  },
  light: {
    stage: "#F5F4F0",
    ink: "#121214",
    dim: "#8A8983",
    line: "#E2E0DA",
    flash: "#5A35D6"
  }
};
function cell(ch) {
  if (ch >= "0" && ch <= "9") return DIGIT + TRACK;
  if (ch === ":") return COLON + TRACK;
  if (ch === ".") return DOT + 0.04 + TRACK;
  return OTHER + TRACK;
}
function parseTime(s) {
  const m = /^(\d+):(\d{2})\.(\d{3})$/.exec(s);
  if (!m) return null;
  return Number(m[1]) * 6e4 + Number(m[2]) * 1e3 + Number(m[3]);
}
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function formatTime(ms, frame, frozen) {
  const clamped = Math.max(0, ms);
  const min = Math.floor(clamped / 6e4);
  const sec = Math.floor(clamped % 6e4 / 1e3);
  const milli = Math.floor(clamped % 1e3);
  const last = frozen ? milli % 10 : Math.floor(hash(frame) * 10);
  const body = Math.floor(milli / 10) * 10 + last;
  return `${min}:${String(sec).padStart(2, "0")}.${String(body).padStart(3, "0")}`;
}
function SplitFlash({
  time = "1:12.408",
  delta = "−0.412",
  label = "Lap time",
  flashLabel = "Fastest lap",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const finalMs = parseTime(time);
  const frozen = t >= RUN || finalMs === null;
  const face = finalMs === null ? time : formatTime(
    finalMs - Math.max(0, RUN - t) * 1e3 / 30,
    Math.floor(t),
    frozen
  );
  const cells = time.split("").map(cell);
  const advance = cells.reduce((a, b) => a + b, 0) - TRACK;
  const first = time[0] ?? "0";
  const lastCh = time[time.length - 1] ?? "0";
  const lsb = first >= "0" && first <= "9" ? DIGIT_LSB[Number(first)] / 1e3 : 0;
  const rsb = lastCh >= "0" && lastCh <= "9" ? DIGIT_RSB[Number(lastCh)] / 1e3 : 0;
  const inkEm = advance - lsb - rsb;
  const fs = Math.min(0.8 * W / inkEm, 0.3 * H / CAP);
  const cap = CAP * fs;
  const inkW = inkEm * fs;
  const inkL = (W - inkW) / 2;
  const penX = inkL - lsb * fs;
  const bandH = cap * 1.72;
  const deltaFs = 0.36 * fs;
  const labelFs = Math.max(13, 0.021 * W);
  const bandY = (H - bandH) / 2 - 0.035 * H;
  const baseline = bandY + (bandH + cap) / 2;
  const bandBottom = bandY + bandH;
  const since = t - RUN;
  const bandOn = frozen && finalMs !== null && !(since >= BLINK_AT && since < BLINK_AT + BLINK_LEN);
  const progress = finalMs === null ? 1 : Math.min(1, Math.max(0, t / RUN));
  const push = 0.955 + 0.045 * PUSH(progress);
  const drop = DROP(
    interpolate(since, [DELTA_AT, DELTA_AT + DELTA_LEN], [0, 1], CLAMP)
  );
  const lineH = Math.max(3, 65e-4 * H);
  const grow = GROW(interpolate(since, [0, GROW_LEN], [0, 1], CLAMP));
  const bandNowH = lineH + (bandH - lineH) * grow;
  const drift = interpolate(since, [0, 60], [-0.08, 0.04], CLAMP);
  const onBand = bandOn ? "#F7F5FF" : c.ink;
  const cx = W / 2;
  const cy = bandY + bandH / 2;
  let pen = penX;
  const glyphs = face.split("").map((ch, i) => {
    const x = pen;
    pen += (cells[i] ?? cell(ch)) * fs;
    return { ch, x };
  });
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: c.stage }, children: /* @__PURE__ */ jsxs(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0 },
      role: "img",
      "aria-label": `${frozen ? flashLabel : label} ${time} ${delta}`,
      children: [
        /* @__PURE__ */ jsxs("defs", { children: [
          /* @__PURE__ */ jsxs(
            "linearGradient",
            {
              id: `${uid}-band`,
              x1: "0",
              y1: "0",
              x2: "1",
              y2: "0.35",
              gradientTransform: `translate(${drift} 0)`,
              children: [
                /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: VOID[2] }),
                /* @__PURE__ */ jsx("stop", { offset: "0.55", stopColor: VOID[1] }),
                /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#9F80FF" })
              ]
            }
          ),
          /* @__PURE__ */ jsx("clipPath", { id: `${uid}-under`, children: /* @__PURE__ */ jsx("rect", { x: 0, y: bandBottom, width: W, height: H }) })
        ] }),
        bandOn ? /* @__PURE__ */ jsx(
          "rect",
          {
            x: 0,
            y: bandBottom - bandNowH,
            width: W,
            height: bandNowH,
            fill: `url(#${uid}-band)`
          }
        ) : null,
        /* @__PURE__ */ jsxs(
          "g",
          {
            transform: `translate(${cx} ${cy}) scale(${frozen ? 1 : push}) translate(${-cx} ${-cy})`,
            children: [
              !frozen ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(
                  "rect",
                  {
                    x: inkL,
                    y: bandBottom - lineH,
                    width: inkW,
                    height: lineH,
                    fill: c.line
                  }
                ),
                /* @__PURE__ */ jsx(
                  "rect",
                  {
                    x: inkL,
                    y: bandBottom - lineH,
                    width: inkW * progress,
                    height: lineH,
                    fill: accent
                  }
                )
              ] }) : null,
              /* @__PURE__ */ jsx(
                "text",
                {
                  x: inkL,
                  y: bandY - 0.5 * labelFs,
                  fill: frozen ? c.flash : c.dim,
                  fontFamily: mono,
                  fontWeight: 500,
                  fontSize: labelFs,
                  style: { letterSpacing: "0.08em", textTransform: "uppercase" },
                  children: frozen ? flashLabel : label
                }
              ),
              glyphs.map((g, i) => /* @__PURE__ */ jsx(
                "text",
                {
                  x: g.x,
                  y: baseline,
                  fill: onBand,
                  fontFamily: display,
                  fontWeight: 500,
                  fontSize: fs,
                  style: { fontFeatureSettings: '"tnum" 1', fontKerning: "none" },
                  children: g.ch
                },
                i
              ))
            ]
          }
        ),
        delta && drop > 0 ? /* @__PURE__ */ jsx("g", { clipPath: `url(#${uid}-under)`, children: /* @__PURE__ */ jsx(
          "text",
          {
            x: inkL + inkW,
            y: bandBottom + deltaFs * (0.28 + CAP) - deltaFs * 1.1 * (1 - drop),
            textAnchor: "end",
            fill: c.flash,
            fontFamily: display,
            fontWeight: 500,
            fontSize: deltaFs,
            style: {
              fontFeatureSettings: '"tnum" 1',
              letterSpacing: "-0.02em"
            },
            children: delta
          }
        ) }) : null
      ]
    }
  ) });
}
export {
  SplitFlash
};
