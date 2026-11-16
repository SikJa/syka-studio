/*
 * Slope Chart: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/slope-chart
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:InstrumentSans
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("InstrumentSans", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:InstrumentSerif
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("InstrumentSerif", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/slope-chart/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sans } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var { fontFamily: serif } = loadFont2("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var DEFAULT_LINES = [
  { before: 14, after: 16 },
  { before: 20, after: 18 },
  { before: 10, after: 13 },
  { before: 24, after: 22 },
  { before: 17, after: 20 },
  { before: 3, after: 5 },
  { before: 28, after: 27 }
];
var DEFAULT_HIGHLIGHT = { before: 6, after: 41 };
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var DRAW_EASE = Easing.bezier(0.45, 0, 0.2, 1);
var CLIMB_EASE = Easing.bezier(0.55, 0, 0.15, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    line: "#9C9BA1",
    axis: "rgba(255,255,255,0.22)",
    tick: "rgba(255,255,255,0.08)",
    // gradients.sh "limb": brightens as the line climbs
    limb: ["accent", "#8a8bff", "#e9ecff"],
    wedge: 0.34,
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    line: "#8F8D87",
    axis: "rgba(18,18,20,0.24)",
    tick: "rgba(18,18,20,0.08)",
    limb: ["#8a8bff", "accent", "#4b2bd6"],
    wedge: 0.18,
    grain: 0.045
  }
};
var AXES = [0, 16];
var GREY_AT = 12;
var GREY_STAGGER = 4;
var GREY_DRAW = 24;
var CLIMB = [60, 100];
var HIT = 98;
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
              seed: 23,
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
function spread(ys, minGap) {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let pass = 0; pass < 8; pass++) {
    for (let k = 1; k < order.length; k++) {
      const gap = order[k].y - order[k - 1].y;
      if (gap < minGap) {
        const push = (minGap - gap) / 2;
        order[k - 1].y -= push;
        order[k].y += push;
      }
    }
  }
  const out = [...ys];
  for (const o of order) out[o.i] = o.y;
  return out;
}
function taper(x0, y0, x1, y1, w0, w1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const a = [x0 + nx * w0 / 2, y0 + ny * w0 / 2];
  const b = [x1 + nx * w1 / 2, y1 + ny * w1 / 2];
  const c = [x1 - nx * w1 / 2, y1 - ny * w1 / 2];
  const d = [x0 - nx * w0 / 2, y0 - ny * w0 / 2];
  return `M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${d[0]} ${d[1]} Z`;
}
var fmt = (n) => Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
function SlopeChart({
  lines = DEFAULT_LINES,
  highlight = DEFAULT_HIGHLIGHT,
  value = "6.8×",
  label = "more launch videos shipped",
  beforeLabel = "Before",
  afterLabel = "After",
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const u = Math.min(W / 1280, H / 720);
  const p = THEMES[theme];
  const greys = lines.slice(0, 8);
  const all = [...greys, highlight];
  const max = Math.max(1, ...all.flatMap((l) => [l.before, l.after]));
  const min = Math.min(0, ...all.flatMap((l) => [l.before, l.after]));
  const xL = W * 0.2;
  const xR = W * 0.58;
  const yTop = H * 0.235;
  const yBot = H * 0.8;
  const yOf = (v) => yBot - (v - min) / (max - min) * (yBot - yTop);
  const axisIn = interpolate(t, AXES, [0, 1], { ...CLAMP, easing: EASE_IO });
  const axisLabelIn = interpolate(t, [6, 22], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const push = interpolate(t, [0, HIT + 30], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const camScale = 0.975 + 0.025 * push;
  const slide = interpolate(t, [CLIMB[0] + 8, HIT + 14], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const camX = W * 0.11 * (1 - slide);
  const climb = interpolate(t, CLIMB, [0, 1], {
    ...CLAMP,
    easing: CLIMB_EASE
  });
  const dim = interpolate(t, [CLIMB[0] - 2, CLIMB[0] + 20], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const leftYs = spread(
    all.map((l) => yOf(l.before)),
    20 * u
  );
  const rightYs = spread(
    greys.map((l) => yOf(l.after)),
    20 * u
  );
  const hx0 = xL;
  const hy0 = yOf(highlight.before);
  const hx1 = xR;
  const hy1 = yOf(highlight.after);
  const tipX = hx0 + (hx1 - hx0) * climb;
  const tipY = hy0 + (hy1 - hy0) * climb;
  const wStart = 2.2 * u;
  const wTip = (2.2 + 5.4 * climb) * u;
  const startDot = spring({
    frame: t - CLIMB[0] + 6,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.6 }
  });
  const hit = spring({
    frame: t - HIT,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.7 }
  });
  const hitO = interpolate(t, [HIT, HIT + 6], [0, 1], CLAMP);
  const ring = interpolate(t, [HIT, HIT + 26], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const lab = interpolate(t, [HIT + 8, HIT + 26], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const valueSize = 156 * u;
  const gradId = `${useId().replace(/[^a-zA-Z0-9_-]/g, "")}-limb`;
  const tipColor = p.limb[p.limb.length - 1];
  const stroke = Math.max(1, u);
  const greyEls = [];
  const greyDots = [];
  greys.forEach((l, i) => {
    const start = GREY_AT + i * GREY_STAGGER;
    const prog = interpolate(t, [start, start + GREY_DRAW], [0, 1], {
      ...CLAMP,
      easing: DRAW_EASE
    });
    if (prog <= 0) return;
    const y0 = yOf(l.before);
    const y1 = yOf(l.after);
    const x = xL + (xR - xL) * prog;
    const y = y0 + (y1 - y0) * prog;
    const o = 0.95 - 0.4 * dim;
    greyEls.push(
      /* @__PURE__ */ jsx(
        "line",
        {
          x1: xL,
          y1: y0,
          x2: x,
          y2: y,
          stroke: p.line,
          strokeWidth: 1.7 * u,
          strokeLinecap: "round",
          opacity: o
        },
        `l${i}`
      )
    );
    const a = interpolate(t, [start, start + 6], [0, 1], CLAMP);
    const b = interpolate(
      t,
      [start + GREY_DRAW - 4, start + GREY_DRAW + 4],
      [0, 1],
      CLAMP
    );
    greyDots.push(
      /* @__PURE__ */ jsx(
        "circle",
        {
          cx: xL,
          cy: y0,
          r: 3.6 * u * (0.6 + 0.4 * a),
          fill: p.line,
          opacity: a * o
        },
        `a${i}`
      ),
      /* @__PURE__ */ jsx(
        "circle",
        {
          cx: xR,
          cy: y1,
          r: 3.6 * u * (0.6 + 0.4 * b),
          fill: p.line,
          opacity: b * o
        },
        `b${i}`
      )
    );
  });
  const gridVals = [0.25, 0.5, 0.75, 1].map((k) => min + (max - min) * k);
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      AbsoluteFill,
      {
        style: {
          transform: `translateX(${camX}px) scale(${camScale})`,
          transformOrigin: "50% 50%"
        },
        children: [
          /* @__PURE__ */ jsxs(
            "svg",
            {
              width: W,
              height: H,
              style: { position: "absolute", inset: 0 },
              "aria-hidden": true,
              children: [
                /* @__PURE__ */ jsxs("defs", { children: [
                  /* @__PURE__ */ jsx(
                    "linearGradient",
                    {
                      id: gradId,
                      gradientUnits: "userSpaceOnUse",
                      x1: hx0,
                      y1: hy0,
                      x2: hx1,
                      y2: hy1,
                      children: p.limb.map((c, i) => /* @__PURE__ */ jsx(
                        "stop",
                        {
                          offset: i / (p.limb.length - 1),
                          stopColor: c === "accent" ? accent : c
                        },
                        c
                      ))
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "linearGradient",
                    {
                      id: `${gradId}-w`,
                      gradientUnits: "userSpaceOnUse",
                      x1: 0,
                      y1: hy1,
                      x2: 0,
                      y2: hy0,
                      children: [
                        /* @__PURE__ */ jsx(
                          "stop",
                          {
                            offset: 0,
                            stopColor: p.limb[1] === "accent" ? accent : p.limb[1],
                            stopOpacity: p.wedge
                          }
                        ),
                        /* @__PURE__ */ jsx("stop", { offset: 1, stopColor: accent, stopOpacity: 0 })
                      ]
                    }
                  )
                ] }),
                gridVals.map((v) => /* @__PURE__ */ jsx(
                  "line",
                  {
                    x1: xL,
                    x2: xL + (xR - xL) * axisIn,
                    y1: yOf(v),
                    y2: yOf(v),
                    stroke: p.tick,
                    strokeWidth: stroke,
                    strokeDasharray: `${2 * u} ${6 * u}`
                  },
                  v
                )),
                [xL, xR].map((x) => /* @__PURE__ */ jsx(
                  "line",
                  {
                    x1: x,
                    x2: x,
                    y1: yBot + 14 * u,
                    y2: yBot + 14 * u - (yBot - yTop + 28 * u) * axisIn,
                    stroke: p.axis,
                    strokeWidth: stroke
                  },
                  x
                )),
                climb > 0 && /* @__PURE__ */ jsx(
                  "path",
                  {
                    d: `M${hx0} ${hy0} L${tipX} ${tipY} L${tipX} ${hy0} Z`,
                    fill: `url(#${gradId}-w)`
                  }
                ),
                greyEls,
                greyDots,
                climb > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(
                    "path",
                    {
                      d: taper(hx0, hy0, tipX, tipY, wStart, wTip),
                      fill: `url(#${gradId})`
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "circle",
                    {
                      cx: tipX,
                      cy: tipY,
                      r: wTip / 2,
                      fill: `url(#${gradId})`
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx(
                  "circle",
                  {
                    cx: hx0,
                    cy: hy0,
                    r: 5 * u * (0.6 + 0.4 * startDot),
                    fill: accent,
                    opacity: Math.min(1, startDot * 1.4)
                  }
                ),
                t >= HIT && /* @__PURE__ */ jsx(
                  "circle",
                  {
                    cx: hx1,
                    cy: hy1,
                    r: (8 + 34 * ring) * u,
                    fill: "none",
                    stroke: tipColor,
                    strokeWidth: 1.5 * u,
                    opacity: (1 - ring) * 0.7
                  }
                ),
                climb > 0 && /* @__PURE__ */ jsx(
                  "circle",
                  {
                    cx: tipX,
                    cy: tipY,
                    r: (6.5 + 2 * hit) * u,
                    fill: `url(#${gradId})`
                  }
                ),
                climb > 0 && /* @__PURE__ */ jsx("circle", { cx: tipX, cy: tipY, r: 2.4 * u, fill: p.bg })
              ]
            }
          ),
          all.map((l, i) => {
            const isHl = i === all.length - 1;
            const start = isHl ? CLIMB[0] - 6 : GREY_AT + i * GREY_STAGGER;
            const a = interpolate(t, [start + 2, start + 14], [0, 1], {
              ...CLAMP,
              easing: EASE_OUT
            });
            const o = isHl ? 1 : 0.9 - 0.45 * dim;
            return /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  left: xL - 120 * u - 18 * u,
                  top: leftYs[i] - 10 * u,
                  width: 120 * u,
                  textAlign: "right",
                  fontFamily: sans,
                  fontWeight: isHl ? 500 : 400,
                  fontSize: 16 * u,
                  lineHeight: `${20 * u}px`,
                  color: isHl ? accent : p.muted,
                  fontVariantNumeric: "tabular-nums",
                  opacity: a * o,
                  transform: `translateX(${(1 - a) * 8 * u}px)`
                },
                children: fmt(l.before)
              },
              `v${i}`
            );
          }),
          greys.map((l, i) => {
            const end = GREY_AT + i * GREY_STAGGER + GREY_DRAW;
            const a = interpolate(t, [end - 4, end + 10], [0, 1], {
              ...CLAMP,
              easing: EASE_OUT
            });
            return /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  left: xR + 18 * u,
                  top: rightYs[i] - 10 * u,
                  fontFamily: sans,
                  fontWeight: 400,
                  fontSize: 16 * u,
                  lineHeight: `${20 * u}px`,
                  color: p.muted,
                  fontVariantNumeric: "tabular-nums",
                  opacity: a * (0.9 - 0.45 * dim),
                  transform: `translateX(${(1 - a) * -8 * u}px)`
                },
                children: fmt(l.after)
              },
              `r${i}`
            );
          }),
          [
            { x: xL, text: beforeLabel },
            { x: xR, text: afterLabel }
          ].map((ax) => /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: ax.x - 100 * u,
                width: 200 * u,
                top: yBot + 30 * u,
                textAlign: "center",
                fontFamily: sans,
                fontWeight: 500,
                fontSize: 18 * u,
                letterSpacing: "-0.01em",
                color: p.fg,
                opacity: axisLabelIn,
                transform: `translateY(${(1 - axisLabelIn) * 8 * u}px)`
              },
              children: ax.text
            },
            ax.text
          )),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                left: xR + 44 * u,
                top: hy1 - valueSize * 0.5,
                opacity: hitO,
                transform: `translateX(${(1 - hit) * -18 * u}px)`
              },
              children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      fontFamily: serif,
                      fontWeight: 400,
                      fontSize: valueSize,
                      lineHeight: 1,
                      letterSpacing: "-0.02em",
                      color: p.fg,
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap"
                    },
                    children: value
                  }
                ),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      marginTop: 10 * u,
                      fontFamily: sans,
                      fontWeight: 500,
                      fontSize: 20 * u,
                      letterSpacing: "-0.01em",
                      color: p.muted,
                      opacity: lab,
                      transform: `translateY(${(1 - lab) * 8 * u}px)`,
                      whiteSpace: "nowrap"
                    },
                    children: label
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  SlopeChart
};
