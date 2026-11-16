/*
 * Bounce Logo: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/bounce-logo
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:InstrumentSerif
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("InstrumentSerif", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:Manrope
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("Manrope", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/bounce-logo/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var manrope = loadFont2("normal", {
  weights: ["500", "600"],
  subsets: ["latin"]
});
var serif = loadFont("italic", { weights: ["400"], subsets: ["latin"] });
var CORNER = 112;
var PERIOD_X = 48.6;
var PERIOD_Y = 47.13;
var RESOLVE_AT = CORNER + 4;
var RESOLVE = 22;
var LINE_AT = CORNER + 22;
var BOUNCE_LOGO_DURATION = CORNER + 56;
var ADV = [
  200,
  329,
  417,
  924,
  602,
  901,
  657,
  229,
  435,
  435,
  446,
  575,
  278,
  420,
  270,
  402,
  626,
  406,
  578,
  562,
  596,
  580,
  621,
  512,
  591,
  621,
  314,
  318,
  622,
  750,
  622,
  534,
  907,
  646,
  619,
  723,
  681,
  575,
  510,
  714,
  697,
  249,
  476,
  612,
  518,
  846,
  696,
  732,
  616,
  732,
  640,
  630,
  600,
  708,
  616,
  949,
  622,
  574,
  630,
  412,
  402,
  412,
  673,
  660,
  506,
  562,
  600,
  561,
  600,
  590,
  362,
  600,
  604,
  249,
  263,
  510,
  249,
  865,
  604,
  600,
  600,
  600,
  374,
  530,
  412,
  604,
  523,
  779,
  536,
  538,
  531,
  430,
  269,
  430,
  680
];
var TRACK = -0.03;
var REMOCN_R_PATH = "M 0.01 0.81 C 0.01 1.73, 0.36 2.79, 1.09 4.13 C 4.91 11.04, 13.45 17.16, 21.7 18.9 C 22.94 19.16, 23.18 19.16, 51.39 19.27 C 76.07 19.36, 80.02 19.4, 81.32 19.57 C 89.89 20.69, 96.2 24.68, 99.38 31.01 C 103.19 38.56, 102.53 50.1, 97.91 57.07 C 94.66 61.96, 89.68 64.99, 83.26 66 C 82.81 66.07, 70.18 66.83, 55.2 67.69 C 24.82 69.43, 27.03 69.23, 24.18 70.4 C 19.9 72.15, 14.84 75.7, 10.65 79.89 C 4.86 85.68, 1.3 91.91, 0.25 98.13 C 0.12 98.85, 0.08 103.13, 0.04 116.66 L 0 134.26 9.5 134.26 L 19 134.26 19.05 119.41 C 19.1 103.27, 19.08 103.82, 19.82 101.04 C 21.79 93.65, 27.86 88.75, 36.45 87.63 C 37.23 87.53, 39.41 87.5, 43.57 87.53 C 50.12 87.59, 50.75 87.65, 53.22 88.45 C 56.61 89.56, 59.67 91.86, 62.02 95.07 C 62.52 95.76, 69.35 103.85, 77.2 113.07 C 85.04 122.28, 91.63 130.04, 91.85 130.32 C 92.07 130.59, 92.5 131.34, 92.82 131.97 C 93.52 133.35, 94.11 133.93, 95.06 134.13 C 95.5 134.23, 98.97 134.26, 106.36 134.23 L 117.01 134.19 100.82 113.07 C 91.91 101.45, 84.52 91.78, 84.39 91.57 C 83.36 89.89, 83.66 87.53, 85.09 86 C 85.79 85.25, 86.36 84.94, 88.07 84.38 C 96.18 81.72, 104.15 76.62, 109.97 70.36 C 120.59 58.93, 124.06 44.32, 119.44 30.43 C 114.59 15.81, 101.93 4.02, 87.64 0.83 C 83.93 0.01, 88.09 0.08, 41.85 0.04 L 0.01 0 0.01 0.81 Z";
var MARK_H = 0.76;
var MARK_W = MARK_H * 124.06 / 134.26;
var MARK_GAP = 0.04;
var LOGO_WORD_W = 3.15;
var CAP = 0.72;
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var BLOOM = Easing.bezier(0.12, 0.9, 0.25, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    fg: "#F3F2EF",
    line: "rgba(243,242,239,0.78)",
    key: "rgba(255,255,255,0.05)",
    grain: 0.07
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    line: "rgba(18,18,20,0.72)",
    key: "rgba(255,255,255,0.9)",
    grain: 0.045
  }
};
function bloomGround(theme, r, drift, W, H) {
  const at = `${W - drift}px ${H + drift * 0.6}px`;
  const rad = Math.max(1, r);
  if (theme === "dark") {
    return [
      `radial-gradient(${rad * 0.42}px ${rad * 0.36}px at ${at}, rgba(244,247,255,0.95) 0%, rgba(143,180,255,0.55) 45%, transparent 100%)`,
      `radial-gradient(${rad}px ${rad * 0.82}px at ${at}, rgba(143,180,255,0.9) 0%, rgba(61,91,255,0.85) 22%, rgba(26,22,96,0.75) 52%, rgba(26,22,96,0.22) 74%, transparent 100%)`
    ].join(", ");
  }
  return [
    `radial-gradient(${rad * 0.45}px ${rad * 0.38}px at ${at}, rgba(61,107,255,0.9) 0%, rgba(61,107,255,0.4) 50%, transparent 100%)`,
    `radial-gradient(${rad}px ${rad * 0.82}px at ${at}, rgba(255,79,184,0.72) 0%, rgba(255,79,184,0.5) 26%, rgba(122,60,255,0.32) 54%, rgba(122,60,255,0.08) 76%, transparent 100%)`
  ].join(", ");
}
function wordWidth(text) {
  let w = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    w += (code >= 32 && code < 127 ? ADV[code - 32] : 600) / 1e3;
    w += TRACK;
  }
  return w - TRACK;
}
function fold(v) {
  const m = (v % 2 + 2) % 2;
  return m > 1 ? 2 - m : m;
}
function travel(f) {
  return {
    x: 1 - (CORNER - f) / PERIOD_X,
    y: 1 - (CORNER - f) / PERIOD_Y
  };
}
function hitsBefore(f) {
  const a = travel(0);
  const b = travel(Math.min(f, CORNER - 1e-3));
  return Math.floor(b.x) - Math.floor(a.x) + Math.floor(b.y) - Math.floor(a.y);
}
function Grain({ opacity }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      style: { position: "absolute", inset: 0, opacity, pointerEvents: "none" },
      "aria-hidden": true,
      children: [
        /* @__PURE__ */ jsxs("filter", { id, children: [
          /* @__PURE__ */ jsx(
            "feTurbulence",
            {
              type: "fractalNoise",
              baseFrequency: "0.9",
              numOctaves: 2,
              seed: 17,
              stitchTiles: "stitch"
            }
          ),
          /* @__PURE__ */ jsx("feColorMatrix", { values: "0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0" })
        ] }),
        /* @__PURE__ */ jsx("rect", { width: "100%", height: "100%", filter: `url(#${id})` })
      ]
    }
  );
}
function Wordmark({
  brand,
  logo,
  color
}) {
  if (logo) {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        "path",
        {
          d: REMOCN_R_PATH,
          fill: color,
          transform: `scale(${100 * MARK_H / 134.26})`
        }
      ),
      /* @__PURE__ */ jsx(
        "text",
        {
          x: 100 * (MARK_W + MARK_GAP),
          y: 100 * MARK_H,
          fill: color,
          fontFamily: manrope.fontFamily,
          fontWeight: 600,
          fontSize: 100,
          style: { letterSpacing: "-0.025em" },
          children: "emocn"
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsx(
    "text",
    {
      x: 0,
      y: 100 * CAP,
      fill: color,
      fontFamily: manrope.fontFamily,
      fontWeight: 500,
      fontSize: 100,
      style: { letterSpacing: `${TRACK}em` },
      children: brand
    }
  );
}
function BounceLogo({
  brand = "remocn",
  line = "Hit the corner.",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const logo = brand.trim().toLowerCase() === "remocn";
  const boxW = logo ? MARK_W + MARK_GAP + LOGO_WORD_W : wordWidth(brand);
  const boxH = logo ? MARK_H : CAP;
  const fs = H * 0.068 / boxH;
  const lw = boxW * fs;
  const lh = boxH * fs;
  const at = (f) => {
    const p = travel(Math.min(f, CORNER));
    return { x: fold(p.x) * (W - lw), y: fold(p.y) * (H - lh) };
  };
  const hits = hitsBefore(t);
  const bounceColor = hits % 2 === 1 ? accent : c.fg;
  const bloom = interpolate(t, [CORNER, CORNER + 26], [0, 1], {
    ...CLAMP,
    easing: BLOOM
  });
  const burst = interpolate(t, [CORNER, CORNER + 1, CORNER + 12], [0, 1, 0], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const drift = Math.max(0, t - CORNER) * 0.35 * (H / 720);
  const resolve = interpolate(t, [RESOLVE_AT, RESOLVE_AT + RESOLVE], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const lineIn = interpolate(t, [LINE_AT, LINE_AT + 16], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const finalScale = Math.min(2.3, W * 0.52 / lw);
  const scale = 1 + (finalScale - 1) * resolve;
  const lineSize = H * 0.062;
  const lineGap = lineSize * 0.95;
  const blockH = lh * finalScale + (line ? lineGap + lineSize * 0.75 : 0);
  const endX = (W - lw * finalScale) / 2;
  const endY = (H - blockH) / 2;
  const now = at(t);
  const x = now.x + (endX - now.x) * resolve;
  const y = now.y + (endY - now.y) * resolve;
  const settled = t >= CORNER;
  const color = settled ? c.fg : bounceColor;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: c.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 70% 80% at 40% 35%, ${c.key}, transparent 70%)`
        }
      }
    ),
    bloom > 0 ? /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: bloomGround(
            theme,
            H * (0.15 + 1.25 * bloom + 0.25 * burst),
            drift,
            W,
            H
          )
        }
      }
    ) : null,
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width: W,
        height: H,
        viewBox: `0 0 ${W} ${H}`,
        style: { position: "absolute", inset: 0 },
        "aria-hidden": true,
        children: [
          /* @__PURE__ */ jsx("g", { transform: `translate(${x} ${y}) scale(${fs * scale / 100})`, children: /* @__PURE__ */ jsx(Wordmark, { brand, logo, color }) }),
          line ? /* @__PURE__ */ jsx(
            "text",
            {
              x: W / 2,
              y: endY + lh * finalScale + lineGap + lineSize * 0.75,
              textAnchor: "middle",
              fill: c.line,
              opacity: lineIn,
              fontFamily: serif.fontFamily,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: lineSize,
              transform: `translate(0 ${(1 - lineIn) * lineSize * 0.5})`,
              style: { letterSpacing: "-0.01em" },
              children: line
            }
          ) : null
        ]
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: c.grain })
  ] });
}
export {
  BOUNCE_LOGO_DURATION,
  BounceLogo
};
