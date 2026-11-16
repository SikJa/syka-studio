/*
 * Spring Bars: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/spring-bars
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:SchibstedGrotesk
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("SchibstedGrotesk", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/spring-bars/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: display } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    coil: "#9A99A0",
    weight: "#4A4950",
    axis: "rgba(255,255,255,0.2)",
    // gradients.sh "fluted": #1d2a8f → #2f7bff → #ff7a3d → #ffe2c4, bottom to top
    hero: ["#1D2A8F", "#2F7BFF", "#B565C2", "#FF7A3D", "#FFE2C4"],
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    coil: "#6E6C67",
    weight: "#BAB8B1",
    axis: "rgba(18,18,20,0.22)",
    hero: ["#1D2A8F", "#2F7BFF", "#B04FB8", "#F2662A", "#FF9A5C"],
    grain: 0.045
  }
};
var SPAWN0 = 14;
var STAGGER = 3;
var FALL = 15;
var ZETA = 0.28;
var COILS = 11;
function Grain({ opacity }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      style: { position: "absolute", inset: 0, opacity },
      "aria-hidden": true,
      children: [
        /* @__PURE__ */ jsxs("filter", { id, children: [
          /* @__PURE__ */ jsx(
            "feTurbulence",
            {
              type: "fractalNoise",
              baseFrequency: "0.9",
              numOctaves: 2,
              seed: 5,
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
function coilPath(cx, base, len, cw, e) {
  const top = base - len;
  const pts = [`M ${cx} ${base}`, `L ${cx} ${base - e}`];
  const body = Math.max(0, len - 2 * e);
  for (let k = 0; k < COILS; k++) {
    const y = base - e - (k + 0.5) / COILS * body;
    const x = cx + (k % 2 === 0 ? -cw / 2 : cw / 2);
    pts.push(`L ${x} ${y}`);
  }
  pts.push(`L ${cx} ${top + e}`, `L ${cx} ${top}`);
  return pts.join(" ");
}
function barPath(x, base, w, h, r) {
  const rr = Math.min(r, h / 2, w / 2);
  const top = base - h;
  return `M ${x} ${base} L ${x} ${top + rr} Q ${x} ${top} ${x + rr} ${top} L ${x + w - rr} ${top} Q ${x + w} ${top} ${x + w} ${top + rr} L ${x + w} ${base} Z`;
}
function SpringBars({
  values = [0.58, 0.72, 0.52, 0.66, 0.97, 0.62, 0.7],
  accentIndex = 4,
  value = "3.4×",
  caption = "Least sag under the same load",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = Math.min(width / 1280, height / 720);
  const p = THEMES[theme];
  const vals = values.slice(0, 10).map((v) => Math.max(0.3, Math.min(1, v)));
  const n = Math.max(1, vals.length);
  const ai = Math.max(0, Math.min(n - 1, Math.round(accentIndex)));
  const chartW = Math.min(width * 0.72, n * 132 * u);
  const pitch = chartW / n;
  const left = (width - chartW) / 2;
  const groundY = height * 0.84;
  const L0 = 340 * u;
  const plateW = Math.min(pitch * 0.62, 84 * u);
  const plateH = 14 * u;
  const coilW = plateW * 0.7;
  const endSeg = 9 * u;
  const sw = Math.max(1, 1.6 * u);
  const springs = vals.map((v, i) => {
    const rest = v * L0 * 0.94;
    const comp = L0 - rest;
    const omega = Math.max(
      0.26,
      Math.min(0.46, 0.3 * Math.sqrt(150 * u / Math.max(comp, 1)))
    );
    const spawn = SPAWN0 + i * STAGGER;
    return { i, rest, comp, omega, spawn, contact: spawn + FALL };
  });
  const lastContact = Math.max(...springs.map((s) => s.contact));
  const MORPH = lastContact + 44;
  const enter = interpolate(t, [0, 14], [0, 1], { ...CLAMP, easing: EASE_IO });
  const morph = interpolate(t, [MORPH, MORPH + 20], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const labelIn = interpolate(t, [MORPH + 10, MORPH + 30], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const capIn = interpolate(t, [MORPH + 18, MORPH + 36], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const lengthAt = (s) => {
    const lt = t - s.contact;
    if (lt <= 0) return L0;
    const wd = s.omega * Math.sqrt(1 - ZETA * ZETA);
    const x0 = s.comp;
    const v0 = -0.3 * x0 * s.omega;
    const decay = Math.exp(-ZETA * s.omega * lt);
    const x = decay * (x0 * Math.cos(wd * lt) + (v0 + ZETA * s.omega * x0) / wd * Math.sin(wd * lt));
    const len = s.rest + x;
    const floor = L0 * 0.16;
    return len < floor * 1.6 ? floor + (len - floor) * 0.4 : len;
  };
  const accentS = springs[ai];
  const accentX = left + pitch * (ai + 0.5);
  const accentTop = groundY - accentS.rest - plateH;
  const valueSize = 112 * u;
  const capSize = 22 * u;
  const labelBottom = accentTop - 26 * u;
  const labelX = Math.max(width * 0.1, Math.min(width * 0.9, accentX));
  const flutedId = `fluted${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const drift = interpolate(t, [0, 160], [0, 1], CLAMP);
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width,
        height,
        style: { position: "absolute", inset: 0, overflow: "visible" },
        "aria-hidden": true,
        children: [
          /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
            "linearGradient",
            {
              id: flutedId,
              gradientUnits: "userSpaceOnUse",
              x1: 0,
              y1: groundY,
              x2: 0,
              y2: accentTop - 6 * u,
              children: [
                /* @__PURE__ */ jsx("stop", { offset: 0, stopColor: p.hero[0] }),
                /* @__PURE__ */ jsx("stop", { offset: 0.3 + 0.03 * drift, stopColor: p.hero[1] }),
                /* @__PURE__ */ jsx("stop", { offset: 0.56 + 0.03 * drift, stopColor: p.hero[2] }),
                /* @__PURE__ */ jsx("stop", { offset: 0.78 + 0.02 * drift, stopColor: p.hero[3] }),
                /* @__PURE__ */ jsx("stop", { offset: 1, stopColor: p.hero[4] })
              ]
            }
          ) }),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: width / 2 - (chartW / 2 + 40 * u) * enter,
              x2: width / 2 + (chartW / 2 + 40 * u) * enter,
              y1: groundY + Math.max(1, u) / 2,
              y2: groundY + Math.max(1, u) / 2,
              stroke: p.axis,
              strokeWidth: Math.max(1, u)
            }
          ),
          springs.map((s) => {
            const cx = left + pitch * (s.i + 0.5);
            const isA = s.i === ai;
            const len = lengthAt(s);
            const appear = interpolate(
              t,
              [2 + s.i * 1.5, 14 + s.i * 1.5],
              [0, 1],
              { ...CLAMP, easing: EASE_OUT }
            );
            const lt = t - s.spawn;
            const startY = -plateH - 24 * u;
            const contactY = groundY - L0 - plateH;
            const k = Math.min(1, Math.max(0, lt / FALL));
            const plateY = lt < FALL ? startY + (contactY - startY) * k * k : groundY - len - plateH;
            const barH = (groundY - plateY) * morph;
            const r = Math.min(3 * u, plateH / 3);
            const color = isA ? `url(#${flutedId})` : p.weight;
            return /* @__PURE__ */ jsxs("g", { children: [
              /* @__PURE__ */ jsx(
                "path",
                {
                  d: coilPath(cx, groundY, len, coilW, endSeg),
                  fill: "none",
                  stroke: isA ? `url(#${flutedId})` : p.coil,
                  strokeWidth: sw,
                  strokeLinejoin: "round",
                  strokeLinecap: "round",
                  opacity: appear * (1 - morph),
                  transform: `translate(0 ${(1 - appear) * 10 * u})`
                }
              ),
              lt >= 0 ? /* @__PURE__ */ jsx(
                "rect",
                {
                  x: cx - plateW / 2,
                  y: plateY,
                  width: plateW,
                  height: plateH,
                  rx: r,
                  fill: color
                }
              ) : null,
              morph > 0 ? /* @__PURE__ */ jsx(
                "path",
                {
                  d: barPath(cx - plateW / 2, groundY, plateW, barH, r),
                  fill: color
                }
              ) : null
            ] }, `s${s.i}`);
          })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: labelX,
          bottom: height - labelBottom,
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12 * u,
          whiteSpace: "nowrap"
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontFamily: display,
                fontWeight: 500,
                fontSize: valueSize,
                lineHeight: 0.8,
                letterSpacing: "-0.04em",
                color: p.fg,
                opacity: labelIn,
                filter: labelIn < 0.99 ? `blur(${(1 - labelIn) * 8 * u}px)` : void 0,
                transform: `translateY(${(1 - labelIn) * 18 * u}px)`
              },
              children: value
            }
          ),
          caption ? /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                fontFamily: display,
                fontWeight: 400,
                fontSize: capSize,
                lineHeight: 1.2,
                letterSpacing: "-0.01em",
                color: p.muted,
                opacity: capIn,
                transform: `translateY(${(1 - capIn) * 8 * u}px)`,
                display: "flex",
                alignItems: "center",
                gap: 10 * u
              },
              children: [
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      width: 8 * u,
                      height: 8 * u,
                      borderRadius: "50%",
                      background: accent
                    }
                  }
                ),
                caption
              ]
            }
          ) : null
        ]
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  SpringBars
};
