/*
 * Live Ticker: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/live-ticker
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Instrument Serif, Manrope) y el cuadro lo da el playhead.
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

// fuente:InstrumentSerif
import { cargarFuente as cargarFuente3 } from "./isla/fuentes";
var loadFont3 = (estilo, opciones) => cargarFuente3("InstrumentSerif", estilo, opciones);
var fontFamily3 = loadFont3().fontFamily;

// fuente:Manrope
import { cargarFuente as cargarFuente4 } from "./isla/fuentes";
var loadFont4 = (estilo, opciones) => cargarFuente4("Manrope", estilo, opciones);
var fontFamily4 = loadFont4().fontFamily;

// ../references/remocn/registry/remocn/live-ticker/index.tsx
import { useId, useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sans } = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var { fontFamily: mono } = loadFont2("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var { fontFamily: serif } = loadFont3("italic", {
  weights: ["400"],
  subsets: ["latin"]
});
var manrope = loadFont4("normal", {
  weights: ["500", "600"],
  subsets: ["latin"]
});
var REMOCN_R_PATH = "M 0.01 0.81 C 0.01 1.73, 0.36 2.79, 1.09 4.13 C 4.91 11.04, 13.45 17.16, 21.7 18.9 C 22.94 19.16, 23.18 19.16, 51.39 19.27 C 76.07 19.36, 80.02 19.4, 81.32 19.57 C 89.89 20.69, 96.2 24.68, 99.38 31.01 C 103.19 38.56, 102.53 50.1, 97.91 57.07 C 94.66 61.96, 89.68 64.99, 83.26 66 C 82.81 66.07, 70.18 66.83, 55.2 67.69 C 24.82 69.43, 27.03 69.23, 24.18 70.4 C 19.9 72.15, 14.84 75.7, 10.65 79.89 C 4.86 85.68, 1.3 91.91, 0.25 98.13 C 0.12 98.85, 0.08 103.13, 0.04 116.66 L 0 134.26 9.5 134.26 L 19 134.26 19.05 119.41 C 19.1 103.27, 19.08 103.82, 19.82 101.04 C 21.79 93.65, 27.86 88.75, 36.45 87.63 C 37.23 87.53, 39.41 87.5, 43.57 87.53 C 50.12 87.59, 50.75 87.65, 53.22 88.45 C 56.61 89.56, 59.67 91.86, 62.02 95.07 C 62.52 95.76, 69.35 103.85, 77.2 113.07 C 85.04 122.28, 91.63 130.04, 91.85 130.32 C 92.07 130.59, 92.5 131.34, 92.82 131.97 C 93.52 133.35, 94.11 133.93, 95.06 134.13 C 95.5 134.23, 98.97 134.26, 106.36 134.23 L 117.01 134.19 100.82 113.07 C 91.91 101.45, 84.52 91.78, 84.39 91.57 C 83.36 89.89, 83.66 87.53, 85.09 86 C 85.79 85.25, 86.36 84.94, 88.07 84.38 C 96.18 81.72, 104.15 76.62, 109.97 70.36 C 120.59 58.93, 124.06 44.32, 119.44 30.43 C 114.59 15.81, 101.93 4.02, 87.64 0.83 C 83.93 0.01, 88.09 0.08, 41.85 0.04 L 0.01 0 0.01 0.81 Z";
function RemocnLogo({ fontSize, color }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "baseline",
        color,
        fontFamily: manrope.fontFamily,
        fontWeight: 600,
        fontSize,
        letterSpacing: "-0.025em",
        lineHeight: 1
      },
      children: [
        /* @__PURE__ */ jsx(
          "svg",
          {
            viewBox: "0 0 124.06 134.26",
            style: { height: "0.76em", width: "auto" },
            "aria-hidden": true,
            children: /* @__PURE__ */ jsx("path", { fill: "currentColor", d: REMOCN_R_PATH })
          }
        ),
        /* @__PURE__ */ jsx("span", { style: { marginLeft: "0.04em" }, children: "emocn" })
      ]
    }
  );
}
var DIGIT_ADV = 0.6;
var COMMA_ADV = 0.19;
var TRACK = -0.035;
var CAP = 0.71;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var BRAKE_AT = 70;
var FREEZE_AT = 104;
var LAST_SPAWN = 70;
var FAST = 0.2;
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    hair: [243, 242, 239],
    base: "#8796EE",
    blobs: ["#ECDCF2", "#8796EE", "#ECDCF2", "#5D72E4"],
    flash: "#FFFFFF",
    band: ["#2E45B7", "#8796EE", "#2E45B7"],
    bandAlpha: 0.42,
    pillFill: "#18181B",
    pillLine: "rgba(243,242,239,0.16)",
    pillText: "rgba(243,242,239,0.74)",
    grain: 0.05
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    hair: [18, 18, 20],
    base: "#2E45B7",
    blobs: ["#0E1645", "#2E45B7", "#5D72E4", "#1B2A7A"],
    flash: "#8796EE",
    band: ["#C4CBF6", "#ECDCF2", "#C4CBF6"],
    bandAlpha: 0.6,
    pillFill: "#FFFFFF",
    pillLine: "rgba(18,18,20,0.14)",
    pillText: "rgba(18,18,20,0.72)",
    grain: 0.035
  }
};
var FORMATS = ["4K", "1080p", "9:16", "60fps", "ProRes", "1:1"];
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function smooth(x) {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}
function bez(a, b, c, d, s) {
  const m = 1 - s;
  return m * m * m * a + 3 * m * m * s * b + 3 * m * s * s * c + s * s * s * d;
}
var LANES = [
  { side: 0, x0: -0.02, y0: 0.5, from: "h", off: 0, pills: false },
  { side: 0, x0: -0.02, y0: 0.27, from: "h", off: -0.22, pills: false },
  { side: 0, x0: 0.135, y0: -0.05, from: "v", off: -0.44, pills: true },
  { side: 0, x0: -0.02, y0: 0.74, from: "h", off: 0.22, pills: false },
  { side: 0, x0: 0.155, y0: 1.05, from: "v", off: 0.44, pills: true },
  { side: 1, x0: 1.02, y0: 0.44, from: "h", off: 0, pills: false },
  { side: 1, x0: 0.86, y0: -0.05, from: "v", off: -0.44, pills: true },
  { side: 1, x0: 1.02, y0: 0.2, from: "h", off: -0.22, pills: false },
  { side: 1, x0: 1.02, y0: 0.7, from: "h", off: 0.22, pills: false },
  { side: 1, x0: 0.875, y0: 1.05, from: "v", off: 0.44, pills: true }
];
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
              seed: 7,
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
function LiveTicker({
  value = 12480312,
  unit = "renders",
  name = "remocn",
  logo,
  kicker = "Live",
  feed = ["Lumen", "Kite", "Orbit", "Halden", "Nova", "Ferro", "Vela", "Pico"],
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const u = H / 720;
  const p = THEMES[theme];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const target = Math.max(0, Math.round(value));
  const n = String(target).length;
  const cols = useMemo(() => {
    const out = [];
    const commas = [];
    let x = 0;
    for (let i = 0; i < n; i++) {
      const place = n - 1 - i;
      out.push({ x, place });
      x += DIGIT_ADV + TRACK;
      if (place > 0 && place % 3 === 0) {
        commas.push({ x, col: i });
        x += COMMA_ADV + TRACK;
      }
    }
    return { out, commas, width: x - TRACK };
  }, [n]);
  const fs = Math.min(W * 0.64 / cols.width, H * 0.32);
  const numW = cols.width * fs;
  const numLeft = (W - numW) / 2;
  const cap = CAP * fs;
  const lift = interpolate(t, [FREEZE_AT, FREEZE_AT + 22], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const baseline = H * 0.555 - lift * 24 * u;
  const numTop = baseline - cap;
  const cy = baseline - cap / 2;
  const rise = Math.min(target * 0.05, 6e3);
  const scale = rise / 6e3;
  const items = useMemo(() => {
    const out = [];
    let k = 0;
    LANES.forEach((lane, li) => {
      const dur = 34 + Math.floor(hash(li * 3.1 + 2) * 10);
      const dotGap = 7 + Math.floor(hash(li * 7.3) * 5);
      for (let s = -dur + Math.floor(hash(li * 1.7) * dotGap); s <= LAST_SPAWN + 6; s += dotGap) {
        out.push({ lane: li, spawn: s, dur, pill: false, text: "", bump: 30 });
      }
      if (!lane.pills) return;
      const period = 24 + Math.floor(hash(li * 5.3 + 1) * 10);
      for (let s = -dur + Math.floor(hash(li * 1.9 + 5) * period) + 3; s <= LAST_SPAWN; s += period) {
        const count = 1 + Math.floor(hash(k * 5.7) * 3);
        out.push({
          lane: li,
          spawn: s,
          dur,
          pill: true,
          text: `+${count} · ${feed[k % Math.max(1, feed.length)] ?? ""} · ${FORMATS[k * 7 % FORMATS.length]}`,
          bump: 120 + 60 * count
        });
        k++;
      }
    });
    return out;
  }, [feed]);
  const r0 = 34 * scale;
  const brakeLen = FREEZE_AT - BRAKE_AT;
  const baseRemaining = (tt) => {
    if (tt >= FREEZE_AT) return 0;
    if (tt >= BRAKE_AT)
      return r0 * (FREEZE_AT - tt) ** 3 / (3 * brakeLen ** 2);
    return r0 * (BRAKE_AT - tt) + r0 * brakeLen / 3;
  };
  const hits = items.map((it) => ({ at: it.spawn + it.dur, amt: it.bump * scale, it })).filter((h) => h.at < FREEZE_AT - 8);
  const valueAt = (tt) => {
    let rem = baseRemaining(tt);
    for (const h of hits) {
      const k = Math.max(0, Math.min(1, (tt - h.at) / 6));
      rem += h.amt * (1 - EASE_OUT(k));
    }
    return target - rem;
  };
  const rate = (tt, place) => Math.abs(valueAt(tt + 0.5) - valueAt(tt - 0.5)) / 10 ** place;
  const columnPos = (tt, place) => {
    const x = valueAt(tt) / 10 ** place;
    const v = rate(tt, place);
    const w = Math.min(1, Math.max(1e-4, 4.5 * v));
    const f = x - Math.floor(x);
    if (v >= FAST) return Math.floor(x);
    return Math.floor(x) + smooth((f - (1 - w)) / w);
  };
  const flash = [0, 0];
  let nudge = 0;
  for (const h of hits) {
    const d = t - h.at;
    if (d < 0 || d > 14) continue;
    const e = Math.exp(-d / 4) * (h.it.pill ? 1 : 0.4);
    const side = LANES[h.it.lane].side;
    flash[side] = Math.max(flash[side], e);
    nudge += Math.sin(Math.min(1, d / 10) * Math.PI) * (h.it.pill ? 1 : 0.35);
  }
  nudge = Math.min(nudge, 1.5);
  const settled = t >= FREEZE_AT;
  const kickIn = interpolate(t, [0, 14], [0.25, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const label = (d) => interpolate(t, [FREEZE_AT + 2 + d, FREEZE_AT + 22 + d], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const streamsOut = interpolate(
    t,
    [FREEZE_AT - 12, FREEZE_AT + 16],
    [1, 0.45],
    {
      ...CLAMP,
      easing: EASE_IO
    }
  );
  const drift = interpolate(t, [0, 150], [0, 1], CLAMP);
  const edgeL = numLeft - 0.012 * W;
  const edgeR = numLeft + numW + 0.012 * W;
  const feather = 46 * u;
  const lanePts = (lane) => {
    const x0 = lane.x0 * W;
    const y0 = lane.y0 * H;
    const x3 = lane.side === 0 ? edgeL + feather : edgeR - feather;
    const y3 = cy + lane.off * cap;
    const x1 = lane.from === "h" ? x0 + (x3 - x0) * 0.5 : x0;
    const y1 = lane.from === "h" ? y0 : y0 + (y3 - y0) * 0.75;
    const x2 = x3 - (x3 - x0) * 0.48;
    return { x0, y0, x1, y1, x2, y2: y3, x3, y3 };
  };
  const at = (lane, s) => {
    const q = lanePts(lane);
    return {
      x: bez(q.x0, q.x1, q.x2, q.x3, s),
      y: bez(q.y0, q.y1, q.y2, q.y3, s)
    };
  };
  const pillH = 28 * u;
  const pillFs = 13 * u;
  const pillW = (it) => it.pill ? it.text.length * 0.6 * pillFs + 34 * u : 0;
  const itemPoint = (it) => {
    const lane = LANES[it.lane];
    const life = (t - it.spawn) / it.dur;
    if (life <= 0) return null;
    if (life < 1) return { ...at(lane, life ** 1.15), s: life ** 1.15 };
    const q = lanePts(lane);
    const vEnd = 3 * 1.15 * Math.abs(q.x3 - q.x2) / it.dur;
    const over = (t - it.spawn - it.dur) * vEnd;
    if (over > feather + 12 * u) return null;
    return { x: q.x3 + (lane.side === 0 ? 1 : -1) * over, y: q.y3, s: 1 };
  };
  const blobs = [
    { x: 0.16 + 0.06 * drift, y: 0.2, r: 0.55 },
    { x: 0.84 - 0.05 * drift, y: 0.3, r: 0.5 },
    { x: 0.62 - 0.08 * drift, y: 0.9, r: 0.45 },
    { x: 0.3 + 0.1 * drift, y: 0.85, r: 0.4 }
  ];
  const gx = (k) => numLeft + numW * k;
  const gy = (k) => numTop - cap * 0.2 + cap * 1.4 * k;
  const step = cap + 0.2 * fs;
  const hair = (a) => `rgba(${p.hair[0]},${p.hair[1]},${p.hair[2]},${a})`;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width: W,
        height: H,
        viewBox: `0 0 ${W} ${H}`,
        style: { position: "absolute", inset: 0 },
        role: "img",
        "aria-label": `${target.toLocaleString("en-US")} ${unit}`,
        children: [
          /* @__PURE__ */ jsxs("defs", { children: [
            blobs.map((b, i) => /* @__PURE__ */ jsxs(
              "radialGradient",
              {
                id: `${uid}b${i}`,
                gradientUnits: "userSpaceOnUse",
                cx: gx(b.x),
                cy: gy(b.y),
                r: numW * b.r,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.blobs[i] }),
                  /* @__PURE__ */ jsx("stop", { offset: "0.7", stopColor: p.blobs[i], stopOpacity: 0 })
                ]
              },
              `b${b.r}`
            )),
            [0, 1].map((side) => /* @__PURE__ */ jsxs(
              "radialGradient",
              {
                id: `${uid}f${side}`,
                gradientUnits: "userSpaceOnUse",
                cx: side === 0 ? numLeft : numLeft + numW,
                cy,
                r: fs * 1.4,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.flash, stopOpacity: 0.9 }),
                  /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: p.flash, stopOpacity: 0 })
                ]
              },
              `f${side}`
            )),
            p.band.map((c, i) => /* @__PURE__ */ jsxs(
              "radialGradient",
              {
                id: `${uid}band${i}`,
                gradientUnits: "userSpaceOnUse",
                cx: W * (0.26 + 0.24 * i + 0.04 * Math.sin(drift * 3 + i * 2)),
                cy,
                r: W * (i === 1 ? 0.22 : 0.34),
                gradientTransform: `translate(0 ${cy}) scale(1 0.3) translate(0 ${-cy})`,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: c }),
                  /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: c, stopOpacity: 0 })
                ]
              },
              `band${c}${i}`
            )),
            /* @__PURE__ */ jsxs("linearGradient", { id: `${uid}feather`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
              /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#fff", stopOpacity: 0 }),
              /* @__PURE__ */ jsx("stop", { offset: "0.12", stopColor: "#fff" }),
              /* @__PURE__ */ jsx("stop", { offset: "0.88", stopColor: "#fff" }),
              /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#fff", stopOpacity: 0 })
            ] }),
            /* @__PURE__ */ jsxs(
              "linearGradient",
              {
                id: `${uid}sink`,
                gradientUnits: "userSpaceOnUse",
                x1: 0,
                y1: 0,
                x2: W,
                y2: 0,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: (edgeL - feather) / W, stopColor: "#fff" }),
                  /* @__PURE__ */ jsx("stop", { offset: edgeL / W, stopColor: "#000" }),
                  /* @__PURE__ */ jsx("stop", { offset: edgeR / W, stopColor: "#000" }),
                  /* @__PURE__ */ jsx("stop", { offset: (edgeR + feather) / W, stopColor: "#fff" })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "mask",
              {
                id: `${uid}streams`,
                maskUnits: "userSpaceOnUse",
                x: 0,
                y: 0,
                width: W,
                height: H,
                children: /* @__PURE__ */ jsx("rect", { width: W, height: H, fill: `url(#${uid}sink)` })
              }
            ),
            /* @__PURE__ */ jsx(
              "mask",
              {
                id: `${uid}win`,
                maskUnits: "userSpaceOnUse",
                x: 0,
                y: 0,
                width: W,
                height: H,
                children: /* @__PURE__ */ jsx(
                  "rect",
                  {
                    x: 0,
                    y: numTop - 0.1 * fs,
                    width: W,
                    height: cap + 0.2 * fs,
                    fill: `url(#${uid}feather)`
                  }
                )
              }
            ),
            cols.out.map((c) => {
              const v = settled ? 0 : rate(t, c.place);
              const roll = Math.abs(
                columnPos(t + 0.5, c.place) - columnPos(t - 0.5, c.place)
              );
              const sd = (v >= FAST ? Math.min(0.04, 8e-3 + v * 0.01) : Math.min(0.04, roll * 0.12 * (settled ? 0 : 1))) * fs;
              return /* @__PURE__ */ jsx(
                "filter",
                {
                  id: `${uid}blur${c.place}`,
                  filterUnits: "userSpaceOnUse",
                  x: 0,
                  y: 0,
                  width: W,
                  height: H,
                  children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: `0 ${sd.toFixed(2)}` })
                },
                `blur${c.place}`
              );
            }),
            /* @__PURE__ */ jsx(
              "mask",
              {
                id: `${uid}num`,
                maskUnits: "userSpaceOnUse",
                x: 0,
                y: 0,
                width: W,
                height: H,
                children: /* @__PURE__ */ jsxs(
                  "g",
                  {
                    fill: "#fff",
                    fontFamily: sans,
                    fontWeight: 300,
                    fontSize: fs,
                    textAnchor: "middle",
                    style: { fontVariantNumeric: "tabular-nums" },
                    transform: `translate(0 ${-nudge * 2.2 * u})`,
                    children: [
                      /* @__PURE__ */ jsx("g", { mask: `url(#${uid}win)`, children: cols.out.map((c, i) => {
                        const enter = interpolate(
                          t,
                          [i * 1.5 - 14, i * 1.5 + 6],
                          [0, 1],
                          { ...CLAMP, easing: EASE_OUT }
                        );
                        const pos = settled ? Math.floor(target / 10 ** c.place) : columnPos(t, c.place);
                        const base = Math.floor(pos);
                        const f = pos - base;
                        const cx = numLeft + (c.x + DIGIT_ADV / 2) * fs;
                        const digit = (d) => (d % 10 + 10) % 10;
                        return /* @__PURE__ */ jsxs(
                          "g",
                          {
                            opacity: enter,
                            filter: `url(#${uid}blur${c.place})`,
                            transform: `translate(0 ${(1 - enter) * 0.6 * fs - f * step})`,
                            children: [
                              /* @__PURE__ */ jsx("text", { x: cx, y: baseline, children: digit(base) }),
                              f > 1e-3 ? /* @__PURE__ */ jsx("text", { x: cx, y: baseline + step, children: digit(base + 1) }) : null
                            ]
                          },
                          `c${c.place}`
                        );
                      }) }),
                      cols.commas.map((c) => {
                        const enter = interpolate(
                          t,
                          [c.col * 1.5 - 13, c.col * 1.5 + 7],
                          [0, 1],
                          { ...CLAMP, easing: EASE_OUT }
                        );
                        return /* @__PURE__ */ jsx(
                          "text",
                          {
                            x: numLeft + (c.x + COMMA_ADV / 2) * fs,
                            y: baseline + (1 - enter) * 0.3 * fs,
                            opacity: enter,
                            children: ","
                          },
                          `comma${c.x}`
                        );
                      })
                    ]
                  }
                )
              }
            )
          ] }),
          /* @__PURE__ */ jsx("g", { opacity: p.bandAlpha * kickIn, children: p.band.map((c, i) => /* @__PURE__ */ jsx(
            "rect",
            {
              width: W,
              height: H,
              fill: `url(#${uid}band${i})`
            },
            `bandr${c}${i}`
          )) }),
          /* @__PURE__ */ jsxs("g", { mask: `url(#${uid}streams)`, children: [
            /* @__PURE__ */ jsx("g", { fill: "none", opacity: streamsOut, children: LANES.map((lane) => {
              const q = lanePts(lane);
              return /* @__PURE__ */ jsx(
                "path",
                {
                  d: `M${q.x0} ${q.y0} C${q.x1} ${q.y1} ${q.x2} ${q.y2} ${q.x3} ${q.y3} L${lane.side === 0 ? edgeL + 1 : edgeR - 1} ${q.y3}`,
                  stroke: hair(lane.pills ? 0.15 : 0.1),
                  strokeWidth: Math.max(1, u)
                },
                `lane${lane.side}${lane.y0}`
              );
            }) }),
            items.map((it, k) => {
              if (it.pill) return null;
              const pt = itemPoint(it);
              if (!pt) return null;
              const acc = k % 4 === 0;
              return /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: pt.x,
                  cy: pt.y,
                  r: (acc ? 3.4 : 2.6) * u,
                  fill: acc ? accent : p.fg,
                  opacity: acc ? 1 : 0.5
                },
                `d${it.lane}-${it.spawn}`
              );
            }),
            /* @__PURE__ */ jsx("g", { fontFamily: mono, fontSize: pillFs, fontWeight: 400, children: items.map((it) => {
              if (!it.pill) return null;
              const pt = itemPoint(it);
              if (!pt) return null;
              const dir = LANES[it.lane].side === 0 ? 1 : -1;
              const fullW = pillW(it);
              const c = smooth((pt.s - 0.58) / 0.26);
              const dotD = 7 * u;
              const w = fullW + (dotD - fullW) * c;
              const h = pillH + (dotD - pillH) * smooth((pt.s - 0.7) / 0.14);
              const x = dir === 1 ? pt.x - w : pt.x;
              const textX = dir === 1 ? 24 * u - (fullW - w) : 24 * u;
              return /* @__PURE__ */ jsxs(
                "g",
                {
                  transform: `translate(0 ${pt.y})`,
                  children: [
                    /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x,
                        y: -h / 2,
                        width: w,
                        height: h,
                        rx: h / 2,
                        fill: p.pillFill,
                        stroke: p.pillLine,
                        strokeWidth: Math.max(1, u) * (1 - c)
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x,
                        y: -h / 2,
                        width: w,
                        height: h,
                        rx: h / 2,
                        fill: accent,
                        opacity: smooth((c - 0.5) / 0.5)
                      }
                    ),
                    /* @__PURE__ */ jsxs(
                      "svg",
                      {
                        x,
                        y: -h / 2,
                        width: w,
                        height: h,
                        overflow: "hidden",
                        opacity: 1 - smooth((c - 0.2) / 0.6),
                        children: [
                          /* @__PURE__ */ jsx(
                            "circle",
                            {
                              cx: textX - 10 * u,
                              cy: h / 2,
                              r: 3 * u,
                              fill: accent
                            }
                          ),
                          /* @__PURE__ */ jsx(
                            "text",
                            {
                              x: textX,
                              y: h / 2 + pillFs * 0.36,
                              fill: p.pillText,
                              style: { whiteSpace: "pre" },
                              children: it.text
                            }
                          )
                        ]
                      }
                    )
                  ]
                },
                `p${it.lane}-${it.spawn}`
              );
            }) })
          ] }),
          /* @__PURE__ */ jsxs("g", { mask: `url(#${uid}num)`, children: [
            /* @__PURE__ */ jsx("rect", { width: W, height: H, fill: p.base }),
            blobs.map((b, i) => /* @__PURE__ */ jsx(
              "rect",
              {
                width: W,
                height: H,
                fill: `url(#${uid}b${i})`
              },
              `nb${b.r}`
            )),
            [0, 1].map((side) => /* @__PURE__ */ jsx(
              "rect",
              {
                width: W,
                height: H,
                fill: `url(#${uid}f${side})`,
                opacity: flash[side] * 0.75
              },
              `fl${side}`
            ))
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: numLeft + 0.04 * fs,
          top: numTop - 0.3 * fs - 13 * u,
          display: "flex",
          alignItems: "center",
          gap: 11 * u,
          fontFamily: mono,
          fontWeight: 500,
          fontSize: 13 * u,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: p.fg,
          opacity: kickIn,
          lineHeight: 1
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 8 * u,
                height: 8 * u,
                borderRadius: 99,
                background: accent,
                opacity: settled ? 1 : 0.6 + 0.4 * Math.cos(t / 24 * Math.PI * 2),
                boxShadow: `0 0 0 ${4 * u}px ${accent}38`
              }
            }
          ),
          /* @__PURE__ */ jsx("span", { children: kicker })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: baseline + 0.22 * fs,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 15 * u,
          lineHeight: 1
        },
        children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                fontFamily: serif,
                fontStyle: "italic",
                fontWeight: 400,
                fontSize: 60 * u,
                letterSpacing: "-0.01em",
                color: p.fg,
                opacity: label(0),
                transform: `translateY(${(1 - label(0)) * 16 * u}px)`
              },
              children: unit
            }
          ),
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                fontFamily: sans,
                fontWeight: 400,
                fontSize: 34 * u,
                letterSpacing: "-0.02em",
                color: p.muted,
                opacity: label(4),
                transform: `translateY(${(1 - label(4)) * 16 * u}px)`
              },
              children: "on"
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                opacity: label(7),
                transform: `translateY(${(1 - label(7)) * 16 * u}px)`
              },
              children: logo ?? (name.trim().toLowerCase() === "remocn" ? /* @__PURE__ */ jsx(RemocnLogo, { fontSize: 38 * u, color: p.fg }) : /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    fontFamily: sans,
                    fontWeight: 500,
                    fontSize: 38 * u,
                    letterSpacing: "-0.03em",
                    color: p.fg
                  },
                  children: name
                }
              ))
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  LiveTicker
};
