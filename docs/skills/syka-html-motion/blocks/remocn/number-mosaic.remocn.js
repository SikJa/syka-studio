/*
 * Number Mosaic: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/number-mosaic
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, Space Grotesk) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:GeistMono
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("GeistMono", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:Manrope
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("Manrope", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// fuente:SpaceGrotesk
import { cargarFuente as cargarFuente3 } from "./isla/fuentes";
var loadFont3 = (estilo, opciones) => cargarFuente3("SpaceGrotesk", estilo, opciones);
var fontFamily3 = loadFont3().fontFamily;

// ../references/remocn/registry/remocn/number-mosaic/index.tsx
import { useId, useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sans } = loadFont3("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var { fontFamily: mono } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var manrope = loadFont2("normal", {
  weights: ["600"],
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
    hair: "rgba(255,255,255,0.18)",
    ink: [243, 242, 239],
    /** Alpha of the three resting tiers of the field. */
    tiers: [0.17, 0.28, 0.44],
    /** field brightness once the number has formed */
    rest: 0.36,
    /** gradients.sh "limb" (#e9ecff #8a8bff #4b2bd6 #160c3a), lit from the top right */
    tile: ["#4B2BD6", "#6A63FF", "#8A8BFF", "#D4D8FF"],
    /** digits printed on the lit tiles */
    print: [10, 10, 11],
    printAlpha: 0.5,
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    hair: "rgba(18,18,20,0.16)",
    ink: [18, 18, 20],
    tiers: [0.09, 0.15, 0.24],
    rest: 0.5,
    tile: ["#3A1FB8", "#4B2BD6", "#6A63F2", "#8A8BFF"],
    print: [255, 255, 255],
    printAlpha: 0.42,
    grain: 0.045
  }
};
var STROKE = 0.25;
var R = STROKE / 2;
var DW = 0.62;
var TRACK = 0.1;
var CX = DW / 2;
var X0 = R;
var X1 = DW - R;
var Y0 = R;
var Y1 = 1 - R;
function arc(cx, cy, rx, ry, a0, a1, n = 36) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}
var JUNCTION = 0.46;
var TOP_BOWL = { cy: (Y0 + JUNCTION) / 2, ry: (JUNCTION - Y0) / 2, rx: 0.19 };
var LOW_BOWL = {
  cy: (JUNCTION + Y1) / 2,
  ry: (Y1 - JUNCTION) / 2,
  rx: CX - R
};
var BOWL = { cy: 0.655, ry: Y1 - 0.655, rx: CX - R };
var GLYPHS = {
  "0": { advance: DW, strokes: [arc(CX, 0.5, CX - R, 0.5 - R, 0, 360, 56)] },
  "1": {
    advance: DW,
    strokes: [
      [
        [0.12, 0.25],
        [0.38, Y0],
        [0.38, Y1]
      ]
    ]
  },
  "2": {
    advance: DW,
    strokes: [
      [...arc(CX, 0.3, CX - R, 0.3 - R, 182, 395), [X0, Y1], [X1 + 0.01, Y1]]
    ]
  },
  "3": {
    advance: DW,
    strokes: [
      arc(CX - 0.01, TOP_BOWL.cy, TOP_BOWL.rx, TOP_BOWL.ry, 200, 450),
      arc(CX, LOW_BOWL.cy, LOW_BOWL.rx, LOW_BOWL.ry, 270, 520)
    ]
  },
  "4": {
    advance: DW,
    strokes: [
      [
        [0.46, Y1],
        [0.46, Y0],
        [X0, 0.69],
        [X1 + 0.03, 0.69]
      ]
    ]
  },
  "5": {
    advance: DW,
    strokes: [
      [
        [X1, Y0],
        [0.15, Y0],
        [0.12, 0.5]
      ],
      arc(CX, BOWL.cy, BOWL.rx, BOWL.ry, 208, 512)
    ]
  },
  "6": {
    advance: DW,
    strokes: [
      arc(CX, BOWL.cy, BOWL.rx, BOWL.ry, 0, 360, 56),
      [
        [0.47, Y0],
        [0.13, 0.6]
      ]
    ]
  },
  "7": {
    advance: DW,
    strokes: [
      [
        [X0, Y0],
        [X1, Y0],
        [0.22, Y1]
      ]
    ]
  },
  "8": {
    advance: DW,
    strokes: [
      arc(CX, TOP_BOWL.cy, TOP_BOWL.rx, TOP_BOWL.ry, 0, 360, 48),
      arc(CX, LOW_BOWL.cy, LOW_BOWL.rx, LOW_BOWL.ry, 0, 360, 48)
    ]
  },
  "9": {
    advance: DW,
    strokes: [
      arc(CX, 1 - BOWL.cy, BOWL.rx, BOWL.ry, 0, 360, 56),
      [
        [0.49, 0.4],
        [0.15, Y1]
      ]
    ]
  },
  ",": {
    advance: 0.26,
    strokes: [
      [
        [0.13, Y1 - 0.02],
        [0.07, Y1 + 0.14]
      ]
    ]
  },
  ".": {
    advance: 0.26,
    strokes: [
      [
        [0.13, Y1],
        [0.13, Y1]
      ]
    ]
  },
  "+": {
    advance: DW,
    strokes: [
      [
        [0.06, 0.56],
        [0.56, 0.56]
      ],
      [
        [CX, 0.31],
        [CX, 0.81]
      ]
    ]
  },
  "%": {
    advance: 0.86,
    strokes: [
      arc(0.2, 0.24, 0.1, 0.13, 0, 360, 28),
      arc(0.66, 0.76, 0.1, 0.13, 0, 360, 28),
      [
        [0.68, Y0],
        [0.18, Y1]
      ]
    ]
  },
  k: {
    advance: 0.6,
    strokes: [
      [
        [X0, Y0],
        [X0, Y1]
      ],
      [
        [0.5, 0.4],
        [X0, 0.74]
      ],
      [
        [0.24, 0.6],
        [0.5, Y1]
      ]
    ]
  },
  M: {
    advance: 0.84,
    strokes: [
      [
        [X0, Y1],
        [X0, Y0],
        [0.42, 0.66],
        [0.84 - R, Y0],
        [0.84 - R, Y1]
      ]
    ]
  },
  x: {
    advance: 0.56,
    strokes: [
      [
        [0.08, 0.4],
        [0.48, Y1]
      ],
      [
        [0.48, 0.4],
        [0.08, Y1]
      ]
    ]
  },
  " ": { advance: 0.3, strokes: [] }
};
GLYPHS.K = GLYPHS.k;
function layoutGlyphs(value) {
  const segs = [];
  let x = 0;
  const chars = Array.from(value);
  chars.forEach((ch, i) => {
    const g = GLYPHS[ch] ?? { advance: 0.4, strokes: [] };
    for (const s of g.strokes) {
      for (let k = 0; k < s.length - 1 || s.length === 1 && k === 0; k++) {
        const a = s[k];
        const b = s[Math.min(k + 1, s.length - 1)];
        segs.push([a[0] + x, a[1], b[0] + x, b[1]]);
      }
    }
    x += g.advance + (i < chars.length - 1 ? TRACK : 0);
  });
  return { segs, width: x };
}
function segDist(px, py, s) {
  const [ax, ay, bx, by] = s;
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  const qx = ax + dx * t - px;
  const qy = ay + dy * t - py;
  return Math.sqrt(qx * qx + qy * qy);
}
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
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
var LIT_STEPS = 6;
function fieldClock(t) {
  const a = 44;
  const b = 92;
  if (t <= a) return t;
  const d = Math.min(t, b) - a;
  return a + d - d * d / (2 * (b - a));
}
function NumberMosaic({
  value = "10,000",
  label = "launch videos rendered",
  name = "remocn",
  logo,
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = height / 720;
  const p = THEMES[theme];
  const gid = `m${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const cellW = 12 * u;
  const cellH = 16 * u;
  const cols = Math.ceil(width * 1.16 / cellW);
  const rows = Math.ceil(height * 1.18 / cellH);
  const ox = (width - cols * cellW) / 2;
  const oy = (height - rows * cellH) / 2;
  const layout = useMemo(() => layoutGlyphs(value), [value]);
  const unit = Math.min(width * 0.84 / layout.width, height * 0.46);
  const numW = layout.width * unit;
  const numTop = height * 0.43 - unit * 0.56;
  const numLeft = (width - numW) / 2;
  const cells = useMemo(() => {
    const feather = 0.55 * cellW / unit;
    const out = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const px = (ox + (c + 0.5) * cellW - numLeft) / unit;
        const py = (oy + (r + 0.5) * cellH - numTop) / unit;
        let cov = 0;
        if (px > -0.4 && px < layout.width + 0.4 && py > -0.4 && py < 1.4) {
          let d = 9;
          for (const s of layout.segs) d = Math.min(d, segDist(px, py, s));
          cov = Math.max(0, Math.min(1, (R + feather - d) / (2 * feather)));
        }
        const n1 = hash(i + 1);
        const n2 = hash(i * 3.7 + 11);
        const n3 = hash(i * 1.3 + 97);
        const xN = Math.max(0, Math.min(1, px / layout.width));
        out.push({
          cov,
          tier: n1 < 0.52 ? 0 : n1 < 0.86 ? 1 : 2,
          rate: n2 < 0.35 ? 0 : 1 / (5 + n2 * 14),
          seed: Math.floor(n3 * 10),
          start: 22 + xN * 26 + hash(i * 5.1 + 3) * 12
        });
      }
    }
    return out;
  }, [rows, cols, cellW, cellH, ox, oy, unit, numLeft, numTop, layout]);
  const enter = interpolate(t, [0, 16], [0.7, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const dim = interpolate(t, [26, 76], [1, p.rest], {
    ...CLAMP,
    easing: EASE_IO
  });
  const cam = interpolate(t, [0, 112], [0, 1], { ...CLAMP, easing: EASE_IO });
  const push = 1.08 - cam * 0.08;
  const rotY = -12 * (1 - cam);
  const rotX = 5 * (1 - cam);
  const clock = fieldClock(t);
  const lx = interpolate(t, [0, 130], [32, 66], CLAMP);
  const ly = 38 + Math.sin(t / 50) * 6;
  const layerCount = 3 + LIT_STEPS;
  const buckets = [];
  for (let l = 0; l < layerCount; l++) buckets.push([]);
  const tiles = Array.from({ length: LIT_STEPS + 1 }, () => "");
  const tw = cellW - 1.6 * u;
  const th = cellH - 1.6 * u;
  for (let r = 0; r < rows; r++) {
    const rowChars = [];
    const rowX = [];
    for (let l = 0; l < layerCount; l++) {
      rowChars.push([]);
      rowX.push([]);
    }
    for (let c = 0; c < cols; c++) {
      const cell = cells[r * cols + c];
      const lit = interpolate(t, [cell.start, cell.start + 12], [0, 1], {
        ...CLAMP,
        easing: EASE_OUT
      });
      const v = cell.cov * lit;
      const step = Math.round(v * LIT_STEPS);
      const k = cell.cov > 0.5 ? Math.min(clock, fieldClock(cell.start + 4)) : clock;
      const digit = (cell.seed + Math.floor(k * cell.rate)) % 10;
      const layer = step === 0 ? cell.tier : 2 + step;
      if (step > 0) {
        const tx = ox + c * cellW + 0.8 * u;
        const ty = oy + r * cellH + 0.8 * u;
        tiles[step] += `M${tx.toFixed(1)} ${ty.toFixed(1)}h${tw.toFixed(1)}v${th.toFixed(1)}h${(-tw).toFixed(1)}Z`;
      }
      rowChars[layer].push(String(digit));
      rowX[layer].push(ox + (c + 0.5) * cellW);
    }
    for (let l = 0; l < layerCount; l++) {
      if (rowChars[l].length)
        buckets[l].push({
          x: rowX[l],
          y: oy + (r + 0.5) * cellH + 4.2 * u,
          s: rowChars[l].join("")
        });
    }
  }
  const ink = p.ink;
  const litColor = (k) => {
    const f = k / LIT_STEPS;
    const a = p.tiers[2] * dim * (1 - f) + p.printAlpha * f;
    const c = ink.map((v, i) => Math.round(v + (p.print[i] - v) * f));
    return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
  };
  const gDrift = interpolate(t, [0, 140], [-0.04, 0.04], CLAMP);
  const lab = (d) => interpolate(t, [84 + d, 108 + d], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const labelTop = numTop + unit * 1.08 + 30 * u;
  const band = interpolate(t, [74, 100], [0, 1], { ...CLAMP, easing: EASE_IO });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          opacity: enter,
          perspective: 1600 * u,
          perspectiveOrigin: "50% 46%"
        },
        children: /* @__PURE__ */ jsx(
          AbsoluteFill,
          {
            style: {
              transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${push})`,
              transformOrigin: "50% 46%"
            },
            children: /* @__PURE__ */ jsxs(
              "svg",
              {
                width,
                height,
                style: { position: "absolute", inset: 0, overflow: "visible" },
                "aria-hidden": true,
                children: [
                  /* @__PURE__ */ jsxs("defs", { children: [
                    /* @__PURE__ */ jsxs(
                      "radialGradient",
                      {
                        id: gid,
                        gradientUnits: "userSpaceOnUse",
                        cx: lx / 100 * width,
                        cy: ly / 100 * height,
                        r: width * 0.62,
                        children: [
                          /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#fff", stopOpacity: 1 }),
                          /* @__PURE__ */ jsx("stop", { offset: "0.55", stopColor: "#fff", stopOpacity: 0.55 }),
                          /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#fff", stopOpacity: 0.22 })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "linearGradient",
                      {
                        id: `${gid}t`,
                        gradientUnits: "userSpaceOnUse",
                        x1: numLeft + numW * gDrift,
                        y1: numTop + unit,
                        x2: numLeft + numW * (1 + gDrift),
                        y2: numTop,
                        children: [accent, ...p.tile.slice(1)].map((col, k) => /* @__PURE__ */ jsx(
                          "stop",
                          {
                            offset: k / (p.tile.length - 1),
                            stopColor: col
                          },
                          `${col}${k}`
                        ))
                      }
                    ),
                    /* @__PURE__ */ jsx("mask", { id: `${gid}k`, children: /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x: -width * 0.1,
                        y: -height * 0.1,
                        width: width * 1.2,
                        height: height * 1.2,
                        fill: `url(#${gid})`
                      }
                    ) })
                  ] }),
                  /* @__PURE__ */ jsx("g", { fill: `url(#${gid}t)`, children: tiles.map(
                    (d, k) => d ? /* @__PURE__ */ jsx(
                      "path",
                      {
                        d,
                        opacity: Math.min(1, k / LIT_STEPS * 1.15)
                      },
                      k
                    ) : null
                  ) }),
                  /* @__PURE__ */ jsxs(
                    "g",
                    {
                      fontFamily: mono,
                      fontSize: 11 * u,
                      textAnchor: "middle",
                      style: { fontVariantNumeric: "tabular-nums" },
                      children: [
                        /* @__PURE__ */ jsx("g", { mask: `url(#${gid}k)`, children: [0, 1, 2].map((l) => /* @__PURE__ */ jsx(
                          "g",
                          {
                            fill: `rgba(${ink[0]},${ink[1]},${ink[2]},${(p.tiers[l] * dim).toFixed(3)})`,
                            fontWeight: 400,
                            children: buckets[l].map((row) => /* @__PURE__ */ jsx("text", { x: row.x.join(" "), y: row.y, children: row.s }, row.y))
                          },
                          l
                        )) }),
                        Array.from({ length: LIT_STEPS }, (_, i) => i + 1).map((k) => /* @__PURE__ */ jsx(
                          "g",
                          {
                            fill: litColor(k),
                            fontWeight: k >= LIT_STEPS - 2 ? 500 : 400,
                            children: buckets[2 + k].map((row) => /* @__PURE__ */ jsx("text", { x: row.x.join(" "), y: row.y, children: row.s }, row.y))
                          },
                          k
                        ))
                      ]
                    }
                  )
                ]
              }
            )
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: labelTop - 34 * u,
          height: 104 * u,
          background: `radial-gradient(ellipse 34% 50% at 50% 50%, ${p.bg} 30%, transparent 100%)`,
          opacity: band
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: labelTop,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 16 * u,
          fontFamily: sans,
          fontSize: 22 * u,
          lineHeight: 1
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: 9 * u,
                opacity: lab(0),
                transform: `translateY(${(1 - lab(0)) * 14 * u}px)`
              },
              children: logo ?? (name.trim().toLowerCase() === "remocn" ? /* @__PURE__ */ jsx(RemocnLogo, { fontSize: 27 * u, color: p.fg }) : /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    color: p.fg,
                    fontWeight: 500,
                    letterSpacing: "-0.03em",
                    fontSize: 26 * u
                  },
                  children: name
                }
              ))
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: Math.max(1, u),
                height: 22 * u,
                background: p.hair,
                transform: `scaleY(${lab(3)})`
              }
            }
          ),
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                color: p.muted,
                fontWeight: 400,
                letterSpacing: "-0.01em",
                opacity: lab(6),
                transform: `translateY(${(1 - lab(6)) * 14 * u}px)`
              },
              children: label
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 75% 75% at 50% 46%, transparent 55%, ${p.bg} 100%)`,
          opacity: 0.85
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  NumberMosaic
};
