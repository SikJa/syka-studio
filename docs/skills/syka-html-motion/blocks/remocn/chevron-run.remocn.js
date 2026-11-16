/*
 * Chevron Run: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/chevron-run
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque, Instrument Serif) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:BricolageGrotesque
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("BricolageGrotesque", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:InstrumentSerif
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("InstrumentSerif", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/chevron-run/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: display } = loadFont("normal", {
  weights: ["500"],
  subsets: ["latin"]
});
var { fontFamily: serif } = loadFont2("italic", {
  weights: ["400"],
  subsets: ["latin"]
});
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var LOCK_AT = 48;
var LOCK_LEN = 14;
var FUSE_AT = 74;
var LAND_AT = 84;
var COLS = 13;
var ROWS = 15;
var BAND_ROWS = 3;
var SLOPE = 0.4;
var FLUTED = ["#FFE2C4", "#FF7A3D", "#2F7BFF", "#1D2A8F"];
var FLUTED_STOPS = [0, 0.3, 0.68, 1];
var THEMES = {
  dark: {
    bg: "#08080A",
    fg: "#F4F3F0",
    muted: "#9A99A0",
    wall: 0.42,
    fluted: FLUTED
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C68",
    wall: 0.5,
    // the cream apex would melt into the paper; start a step warmer
    fluted: ["#FFA05E", "#FF7A3D", "#2F7BFF", "#1D2A8F"]
  }
};
var hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
var chevronPath = (x, y, a, th) => {
  const h = a * SLOPE;
  return `M ${x} ${y} L ${x + a} ${y + h} L ${x + a} ${y + h + th} L ${x} ${y + th} L ${x - a} ${y + h + th} L ${x - a} ${y + h} Z`;
};
function ChevronRun({
  value = "+312%",
  caption = "growth since launch",
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const u = H / 720;
  const p = THEMES[theme];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const cx = W / 2;
  const apexY = H * 0.07;
  const T = H * 0.24;
  const outerY = (x) => apexY + Math.abs(x - cx) * SLOPE;
  const innerApexY = apexY + T;
  const giantA = W * 0.75;
  const gradY0 = apexY;
  const gradY1 = apexY + W / 2 * SLOPE + T;
  const gradAt = (y) => interpolateColors(
    Math.max(0, Math.min(1, (y - gradY0) / (gradY1 - gradY0))),
    FLUTED_STOPS,
    p.fluted
  );
  const colStep = W / (COLS - 1);
  const rowStep = H * 0.078;
  const L = ROWS * rowStep;
  const a = colStep * 0.41;
  const th = H * 0.025;
  const travel = (tt) => {
    const x = Math.max(0, tt);
    return (3.2 * x + 0.3 * x * x) * u;
  };
  const vel = (tt) => (travel(tt + 0.5) - travel(tt - 0.5)) / u;
  const lockStart = (c) => LOCK_AT + Math.abs(c - (COLS - 1) / 2) * 1.3;
  const fuse = interpolate(t, [FUSE_AT, FUSE_AT + 12], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const blurBase = Math.min(9 * u, vel(Math.min(t, LOCK_AT + 10)) * 0.28 * u);
  const streamY = (c, k, tt) => {
    const mult = 0.86 + 0.28 * hash(c * 7.3);
    const phase = hash(c * 3.1 + 1) * rowStep + c % 2 * rowStep * 0.5;
    const y0 = k * rowStep + phase;
    const y = ((y0 - travel(tt) * mult) % L + L) % L;
    return y - rowStep * 1.2;
  };
  const runners = [];
  const lockers = [];
  for (let c = 0; c < COLS; c++) {
    const x = c * colStep;
    const tL = lockStart(c);
    const band = outerY(x);
    const taken = /* @__PURE__ */ new Set();
    const picks = [];
    for (let r = 0; r < BAND_ROWS; r++) {
      const ty = band + T * (r + 0.18) / BAND_ROWS;
      let best = -1;
      let bestD = Number.POSITIVE_INFINITY;
      for (let k = 0; k < ROWS; k++) {
        if (taken.has(k)) continue;
        const d = streamY(c, k, tL) - ty;
        if (d >= -rowStep * 0.25 && d < bestD) {
          bestD = d;
          best = k;
        }
      }
      if (best >= 0) {
        taken.add(best);
        picks.push({ k: best, y0: streamY(c, best, tL), ty });
      }
    }
    for (let k = 0; k < ROWS; k++) {
      const pick = picks.find((q) => q.k === k);
      const tone = 0.35 + 0.65 * hash(c * 13.7 + k * 3.3);
      const isAccent = hash(c * 5.1 + k * 9.7) > 0.9;
      if (pick && t >= tL) {
        const e = EASE_OUT(Math.max(0, Math.min(1, (t - tL) / LOCK_LEN)));
        const y2 = pick.y0 + (pick.ty - pick.y0) * e;
        const tint = interpolate(t, [tL, tL + LOCK_LEN], [0, 1], CLAMP);
        const grow = 1 + 0.42 * fuse;
        lockers.push(
          /* @__PURE__ */ jsx(
            "path",
            {
              d: chevronPath(x, y2, a * grow, th * (1 + 1.6 * fuse)),
              fill: interpolateColors(
                tint,
                [0, 1],
                [isAccent ? accent : p.fg, gradAt(y2 + th)]
              ),
              opacity: (isAccent ? 1 : p.wall * tone) + (1 - (isAccent ? 1 : p.wall * tone)) * tint
            },
            `l${c}-${k}`
          )
        );
        continue;
      }
      const y = streamY(c, k, t);
      const leave = interpolate(t, [tL - 2, tL + 10], [1, 0], CLAMP);
      if (leave <= 0 || y < -rowStep * 1.2 || y > H + rowStep) continue;
      runners.push(
        /* @__PURE__ */ jsx(
          "path",
          {
            d: chevronPath(x, y, a, th),
            fill: isAccent ? accent : p.fg,
            opacity: leave * (isAccent ? 0.95 : p.wall * tone)
          },
          `r${c}-${k}`
        )
      );
    }
  }
  const yBase = H * 0.8;
  const capH = 0.66;
  const textEm = 2.86;
  const F = Math.min(
    ((yBase - innerApexY) / SLOPE - 0.12 * W) / (textEm / 2 + capH / SLOPE),
    W * 0.7 / textEm
  );
  const land = interpolate(t, [LAND_AT, LAND_AT + 14], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const capIn = interpolate(t, [LAND_AT + 8, LAND_AT + 24], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const solid = interpolate(t, [FUSE_AT + 2, FUSE_AT + 12], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const settle = interpolate(t, [FUSE_AT, FUSE_AT + 20], [0.985, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const drift = interpolate(t, [FUSE_AT, 150], [0, 1], CLAMP);
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width: W,
        height: H,
        viewBox: `0 0 ${W} ${H}`,
        style: { position: "absolute", inset: 0 },
        role: "img",
        "aria-label": `${value} ${caption}`,
        children: [
          /* @__PURE__ */ jsxs("defs", { children: [
            /* @__PURE__ */ jsx(
              "filter",
              {
                id: `${uid}smear`,
                filterUnits: "userSpaceOnUse",
                x: 0,
                y: -H * 0.2,
                width: W,
                height: H * 1.4,
                children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: `0 ${blurBase.toFixed(2)}` })
              }
            ),
            /* @__PURE__ */ jsx(
              "linearGradient",
              {
                id: `${uid}fluted`,
                gradientUnits: "userSpaceOnUse",
                x1: cx + W * 0.025 * drift,
                y1: gradY0,
                x2: cx - W * 0.025 * drift,
                y2: gradY1,
                children: p.fluted.map((c, i) => /* @__PURE__ */ jsx("stop", { offset: FLUTED_STOPS[i], stopColor: c }, c))
              }
            ),
            /* @__PURE__ */ jsx("clipPath", { id: `${uid}giant`, children: /* @__PURE__ */ jsx("path", { d: chevronPath(cx, apexY, giantA, T) }) })
          ] }),
          /* @__PURE__ */ jsx("g", { filter: blurBase > 0.3 ? `url(#${uid}smear)` : void 0, children: runners }),
          /* @__PURE__ */ jsx(
            "g",
            {
              opacity: 1 - solid,
              clipPath: fuse > 0 ? `url(#${uid}giant)` : void 0,
              children: lockers
            }
          ),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: chevronPath(cx, apexY, giantA, T),
              fill: `url(#${uid}fluted)`,
              opacity: solid,
              transform: `translate(${cx} ${apexY + T}) scale(${settle}) translate(${-cx} ${-(apexY + T)})`
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: yBase - F * 0.86,
          textAlign: "center",
          fontFamily: display,
          fontWeight: 500,
          fontSize: F,
          lineHeight: 1,
          letterSpacing: "-0.035em",
          color: p.fg,
          opacity: Math.min(1, land * 1.8),
          transform: `translateY(${(1 - land) * -0.28 * F}px)`,
          whiteSpace: "nowrap"
        },
        children: value
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: yBase + 0.16 * F,
          textAlign: "center",
          fontFamily: serif,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 46 * u,
          lineHeight: 1,
          letterSpacing: "-0.01em",
          color: p.fg,
          opacity: capIn * 0.78,
          transform: `translateY(${(1 - capIn) * 12 * u}px)`
        },
        children: caption
      }
    )
  ] });
}
export {
  ChevronRun
};
