/*
 * Sparkline Thread: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/sparkline-thread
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

// ../references/remocn/registry/remocn/sparkline-thread/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: mono } = loadFont2("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var { fontFamily: display } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var DEFAULT_VALUES = [20, 26, 24, 29, 35, 34, 41, 38, 49, 56, 53, 64, 70, 77];
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: "#02030a",
    fg: "#F3F2EF",
    muted: "#8B8C96",
    axis: "rgba(255,255,255,0.14)",
    thread: 0.78,
    stroke: ["#3d5bff", "#8fb4ff", "#f4f7ff"],
    area: [
      ["#8fb4ff", 0.42],
      ["#3d5bff", 0.26],
      ["#1a1660", 0]
    ],
    wash: "rgba(143,180,255,0.07)",
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    axis: "rgba(18,18,20,0.16)",
    thread: 0.7,
    stroke: ["#8fb4ff", "#3d5bff", "#1a1660"],
    area: [
      ["#3d5bff", 0.3],
      ["#8fb4ff", 0.2],
      ["#8fb4ff", 0]
    ],
    wash: "rgba(255,255,255,0.7)",
    grain: 0.045
  }
};
var POP = -6;
var POP_STAGGER = 2;
var THREAD = [22, 64];
var THICKEN = [62, 84];
var BLOOM = 82;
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
function monotone(pts) {
  const n = pts.length;
  if (n < 2) return pts;
  const dx = pts.slice(1).map((q, i) => q[0] - pts[i][0]);
  const sl = pts.slice(1).map((q, i) => (q[1] - pts[i][1]) / dx[i]);
  const m = pts.map((_, i) => {
    if (i === 0) return sl[0];
    if (i === n - 1) return sl[n - 2];
    if (sl[i - 1] * sl[i] <= 0) return 0;
    return 2 * sl[i - 1] * sl[i] / (sl[i - 1] + sl[i]);
  });
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [, y1] = pts[i + 1];
    const h = dx[i];
    for (let k = 0; k < 16; k++) {
      const s = k / 16;
      const s2 = s * s;
      const s3 = s2 * s;
      const y = (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * h * m[i + 1];
      out.push([x0 + s * h, y]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}
function cut(curve, x) {
  const pts = [];
  for (let i = 0; i < curve.length; i++) {
    const [cx, cy] = curve[i];
    if (cx <= x) {
      pts.push([cx, cy]);
      continue;
    }
    if (i > 0) {
      const [px, py] = curve[i - 1];
      const k = (x - px) / (cx - px);
      pts.push([x, py + (cy - py) * k]);
    }
    break;
  }
  return pts;
}
var toD = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
function splitMetric(metric) {
  const m = metric.match(/^([^\d]*)([\d.,]+)(.*)$/);
  if (!m) return null;
  const n = Number.parseFloat(m[2].replace(/,/g, ""));
  if (!Number.isFinite(n)) return null;
  const decimals = (m[2].split(".")[1] ?? "").length;
  return { pre: m[1], n, post: m[3], decimals, grouped: m[2].includes(",") };
}
var lerp = (a, b, k) => a + (b - a) * k;
function SparklineThread({
  values = DEFAULT_VALUES,
  metric = "+212%",
  label = "weekly renders",
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const u = height / 720;
  const p = THEMES[theme];
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const L = width * 0.07;
  const R = width * 0.54;
  const T = height * 0.3;
  const B = height * 0.7;
  const base = height * 0.8;
  const data = values.length >= 2 ? values : DEFAULT_VALUES;
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const pts = data.map(
    (v, i) => [
      lerp(L, R, i / (data.length - 1)),
      lerp(B, T, hi === lo ? 0.5 : (v - lo) / (hi - lo))
    ]
  );
  const curve = monotone(pts);
  const last = pts[pts.length - 1];
  const threadX = interpolate(t, THREAD, [L, R], { ...CLAMP, easing: EASE_IO });
  const thickX = interpolate(t, THICKEN, [L, R], { ...CLAMP, easing: EASE_IO });
  const threadPts = cut(curve, threadX);
  const thickPts = cut(curve, thickX);
  const head = threadPts[threadPts.length - 1] ?? pts[0];
  const headO = interpolate(t, [THREAD[0], THREAD[0] + 4], [0, 1], CLAMP) * interpolate(t, [THREAD[1] - 4, THREAD[1] + 2], [1, 0], CLAMP);
  const bloom = spring({
    frame: t - BLOOM,
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.7 }
  });
  const ring = interpolate(t, [BLOOM, BLOOM + 28], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const leader = interpolate(t, [BLOOM + 2, BLOOM + 16], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const numIn = interpolate(t, [BLOOM + 6, BLOOM + 24], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const count = interpolate(t, [BLOOM + 6, BLOOM + 30], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const labIn = interpolate(t, [BLOOM + 16, BLOOM + 34], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const fillIn = interpolate(
    t,
    [THICKEN[0] + 6, THICKEN[1] + 10],
    [0, 1],
    CLAMP
  );
  const parts = splitMetric(metric);
  const shown = parts ? `${parts.pre}${(parts.n * count).toLocaleString("en-US", {
    minimumFractionDigits: parts.decimals,
    maximumFractionDigits: parts.decimals,
    useGrouping: parts.grouped
  })}${parts.post}` : metric;
  const metricX = R + width * 0.055;
  const numSize = 136 * u;
  const fillD = thickPts.length > 1 ? `${toD(thickPts)} L${thickPts[thickPts.length - 1][0].toFixed(2)} ${base.toFixed(2)} L${L.toFixed(2)} ${base.toFixed(2)} Z` : "";
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(circle ${height * 0.55}px at ${t < BLOOM ? head[0] : last[0]}px ${t < BLOOM ? head[1] : last[1]}px, ${p.wash}, transparent 100%)`
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width,
        height,
        style: { position: "absolute", inset: 0 },
        "aria-hidden": true,
        children: [
          /* @__PURE__ */ jsxs("defs", { children: [
            /* @__PURE__ */ jsx(
              "linearGradient",
              {
                id: `${id}f`,
                gradientUnits: "userSpaceOnUse",
                x1: 0,
                y1: T,
                x2: 0,
                y2: base,
                children: p.area.map(([c, o], i) => /* @__PURE__ */ jsx(
                  "stop",
                  {
                    offset: i / (p.area.length - 1),
                    stopColor: c,
                    stopOpacity: o
                  },
                  `${c}${i}`
                ))
              }
            ),
            /* @__PURE__ */ jsx(
              "linearGradient",
              {
                id: `${id}s`,
                gradientUnits: "userSpaceOnUse",
                x1: L,
                y1: B,
                x2: R,
                y2: T,
                children: p.stroke.map((c, i) => /* @__PURE__ */ jsx(
                  "stop",
                  {
                    offset: i / (p.stroke.length - 1),
                    stopColor: c
                  },
                  `${c}${i}`
                ))
              }
            ),
            /* @__PURE__ */ jsxs("radialGradient", { id: `${id}h`, children: [
              /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.stroke[1], stopOpacity: 0.32 }),
              /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: p.stroke[1], stopOpacity: 0 })
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: L,
              y1: base,
              x2: interpolate(t, [0, 26], [lerp(L, R, 0.3), R], {
                ...CLAMP,
                easing: EASE_OUT
              }),
              y2: base,
              stroke: p.axis,
              strokeWidth: Math.max(1, u)
            }
          ),
          pts.map(([x], i) => {
            const a = interpolate(
              t,
              [POP + i * POP_STAGGER, POP + i * POP_STAGGER + 8],
              [0, 1],
              CLAMP
            );
            return /* @__PURE__ */ jsx(
              "line",
              {
                x1: x,
                y1: base,
                x2: x,
                y2: base + 7 * u,
                stroke: p.axis,
                strokeWidth: Math.max(1, u),
                opacity: a
              },
              `tick-${x}`
            );
          }),
          fillD && /* @__PURE__ */ jsx("path", { d: fillD, fill: `url(#${id}f)`, opacity: fillIn }),
          threadPts.length > 1 && /* @__PURE__ */ jsx(
            "path",
            {
              d: toD(threadPts),
              fill: "none",
              stroke: p.fg,
              strokeOpacity: p.thread,
              strokeWidth: 1.3 * u,
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ),
          thickPts.length > 1 && /* @__PURE__ */ jsx(
            "path",
            {
              d: toD(thickPts),
              fill: "none",
              stroke: `url(#${id}s)`,
              strokeWidth: 3.6 * u,
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ),
          pts.map(([x, y], i) => {
            const isLast = i === pts.length - 1;
            const pop = spring({
              frame: t - POP - i * POP_STAGGER,
              fps,
              config: { damping: 12, stiffness: 200, mass: 0.6 }
            });
            const o = interpolate(
              t,
              [POP + i * POP_STAGGER, POP + i * POP_STAGGER + 5],
              [0, 1],
              CLAMP
            );
            const threaded = interpolate(
              threadX - x,
              [0, 2 * u, 40 * u],
              [0, 1, 0],
              CLAMP
            );
            const absorbed = isLast || t < THICKEN[0] ? 0 : interpolate(thickX - x, [-6 * u, 10 * u], [0, 1], CLAMP);
            const r = 4 * u * (0.5 + 0.5 * pop) * (1 + 0.45 * threaded) * (1 - absorbed);
            if (isLast && t >= BLOOM) return null;
            return /* @__PURE__ */ jsx(
              "circle",
              {
                cx: x,
                cy: y,
                r: Math.max(0, r),
                fill: absorbed > 0 ? p.stroke[1] : p.fg,
                opacity: o
              },
              `dot-${x}`
            );
          }),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: head[0],
              cy: head[1],
              r: 16 * u,
              fill: `url(#${id}h)`,
              opacity: headO
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: head[0],
              cy: head[1],
              r: 2.6 * u,
              fill: p.fg,
              opacity: headO
            }
          ),
          t >= BLOOM && /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx(
              "circle",
              {
                cx: last[0],
                cy: last[1],
                r: 30 * u,
                fill: `url(#${id}h)`,
                opacity: bloom
              }
            ),
            /* @__PURE__ */ jsx(
              "circle",
              {
                cx: last[0],
                cy: last[1],
                r: lerp(8, 52, ring) * u,
                fill: "none",
                stroke: accent,
                strokeWidth: 1.4 * u,
                opacity: (1 - ring) * 0.75
              }
            ),
            /* @__PURE__ */ jsx(
              "line",
              {
                x1: last[0] + 14 * u,
                y1: last[1],
                x2: lerp(last[0] + 14 * u, metricX - 18 * u, leader),
                y2: last[1],
                stroke: p.fg,
                strokeOpacity: 0.3,
                strokeWidth: Math.max(1, u),
                strokeDasharray: `${2 * u} ${5 * u}`,
                strokeLinecap: "round"
              }
            ),
            /* @__PURE__ */ jsx(
              "circle",
              {
                cx: last[0],
                cy: last[1],
                r: lerp(4, 8, bloom) * u,
                fill: p.bg,
                stroke: p.stroke[2],
                strokeWidth: 3 * u
              }
            ),
            /* @__PURE__ */ jsx(
              "circle",
              {
                cx: last[0],
                cy: last[1],
                r: lerp(0, 3, bloom) * u,
                fill: p.stroke[2]
              }
            )
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: metricX,
          top: last[1] - numSize * 0.52,
          opacity: numIn,
          transform: `translateX(${(1 - numIn) * -22 * u}px)`
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontFamily: display,
                fontWeight: 400,
                fontSize: numSize,
                lineHeight: 1,
                letterSpacing: "-0.05em",
                color: p.fg,
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap"
              },
              children: shown
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                marginTop: 18 * u,
                marginLeft: 6 * u,
                fontFamily: mono,
                fontWeight: 400,
                fontSize: 18 * u,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: p.muted,
                opacity: labIn,
                transform: `translateY(${(1 - labIn) * 8 * u}px)`,
                whiteSpace: "nowrap"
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
          background: `radial-gradient(ellipse 80% 80% at 50% 50%, transparent 60%, ${p.bg} 100%)`,
          opacity: 0.6,
          pointerEvents: "none"
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  SparklineThread
};
