/*
 * Fourier Sum: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/fourier-sum
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (JetBrainsMono -> Geist Mono, Newsreader -> Instrument Serif) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:JetBrainsMono
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("JetBrainsMono", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:Newsreader
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("Newsreader", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/fourier-sum/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sans } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin", "greek"]
});
var { fontFamily: display } = loadFont2("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
loadFont2("italic", { weights: ["400"], subsets: ["latin"] });
var AURORA = ["#a0f0c8", "#3fb5a3", "#5147b6", "#b25c9c"];
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var DRAW = Easing.bezier(0.45, 0, 0.25, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    hair: "rgba(243,242,239,0.82)",
    base: "rgba(255,255,255,0.14)",
    wash: "rgba(255,255,255,0.045)",
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    hair: "rgba(18,18,20,0.78)",
    base: "rgba(18,18,20,0.14)",
    wash: "rgba(255,255,255,0.7)",
    grain: 0.045
  }
};
var ROW_DRAW_AT = 0;
var ROW_STAGGER = 6;
var ROW_DRAW_DUR = 22;
var SLOT_IN = [22, 40];
var MERGE_AT = 44;
var MERGE_STAGGER = 11;
var MERGE_DUR = 20;
var PHASE = Math.PI / 2;
var lerp = (a, b, k) => a + (b - a) * k;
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
function wavePath(x0, w, yc, amp, fn, periods, prog, samples) {
  const n = Math.max(2, Math.ceil(samples * prog));
  let d = "";
  for (let i = 0; i <= n; i++) {
    const k = prog * i / n;
    const x = x0 + w * k;
    const y = yc - amp * fn(k * periods * Math.PI * 2);
    d += `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}
function FourierSum({
  harmonics = [1, 3, 5, 7, 9],
  title = "Many parts. One signal.",
  periods = 2,
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const u = H / 720;
  const p = THEMES[theme];
  const count = harmonics.length;
  const maxN = Math.max(...harmonics);
  const samples = Math.max(240, Math.ceil(maxN * periods * 14));
  const labelCol = 58 * u;
  const waveW = W * 0.7;
  const blockX = (W - labelCol - waveW) / 2;
  const waveX = blockX + labelCol;
  const gap = Math.min(80 * u, H * 0.6 / Math.max(1, count));
  const amp = Math.min(34 * u, gap * 0.42);
  const midY = H * 0.5;
  const mergeStart = (i) => MERGE_AT + i * MERGE_STAGGER;
  const mergeEnd = mergeStart(count - 1) + MERGE_DUR;
  const merge = harmonics.map(
    (_, i) => interpolate(t, [mergeStart(i), mergeStart(i) + MERGE_DUR], [0, 1], {
      ...CLAMP,
      easing: EASE_IO
    })
  );
  const merged = merge.reduce((a, b) => a + b, 0);
  const remaining = count - merged;
  const slotIndexY = (idx) => midY + (idx - remaining / 2) * gap;
  const rowIndex = (i) => 1 + i - merged;
  const FINAL = [mergeEnd - 2, mergeEnd + 26];
  const TITLE_AT = mergeEnd + 14;
  const weights = harmonics.map(
    (_, i) => interpolate(
      t,
      [mergeStart(i) + MERGE_DUR * 0.5, mergeStart(i) + MERGE_DUR],
      [0, 1],
      { ...CLAMP, easing: EASE_IO }
    )
  );
  const sumFn = (th) => harmonics.reduce(
    (s, n, i) => s + weights[i] * Math.sin(n * (th + PHASE)) / n,
    0
  );
  const slotY = slotIndexY(0);
  const fin = interpolate(t, FINAL, [0, 1], { ...CLAMP, easing: EASE_IO });
  const finW = W * 0.74;
  const finY = H * 0.43;
  const sumX = lerp(waveX, (W - finW) / 2, fin);
  const sumW = lerp(waveW, finW, fin);
  const sumY = lerp(slotY, finY, fin);
  const sumAmp = lerp(amp, 108 * u, fin);
  const sumStroke = lerp(2.6, 5.5, fin) * u;
  const sumO = Math.min(1, weights[0] * 2.5);
  const slotIn = interpolate(t, SLOT_IN, [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const slotO = slotIn * (1 - fin);
  const titleA = interpolate(t, [TITLE_AT, TITLE_AT + 20], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const capY = lerp(slotY - amp - 40 * u, finY - 158 * u, fin);
  const gid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const isDark = theme === "dark";
  const drift = interpolate(t, [0, 180], [0, 1], { ...CLAMP, easing: EASE_IO });
  const stops = isDark ? [AURORA[0], AURORA[1], AURORA[2], AURORA[3]] : [AURORA[1], AURORA[2], AURORA[3]];
  const gx1 = sumX - sumW * 0.12 * drift;
  const gx2 = sumX + sumW * (1.04 - 0.12 * drift);
  const fillO = fin * (isDark ? 0.34 : 0.26);
  const sentence = title.match(/^(.*?[.!?\u2026])\s+(.+)$/);
  const inkText = {
    backgroundImage: `linear-gradient(90deg, ${stops.join(", ")})`,
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent"
  };
  const capX = lerp(waveX, W / 2, fin);
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse ${W * 0.5}px ${H * 0.45}px at 50% 46%, ${p.wash}, transparent 100%)`
        }
      }
    ),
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
                id: `${gid}s`,
                gradientUnits: "userSpaceOnUse",
                x1: gx1,
                x2: gx2,
                y1: 0,
                y2: 0,
                children: stops.map((c, i) => /* @__PURE__ */ jsx("stop", { offset: i / (stops.length - 1), stopColor: c }, c))
              }
            ),
            /* @__PURE__ */ jsxs(
              "linearGradient",
              {
                id: `${gid}f`,
                gradientUnits: "userSpaceOnUse",
                x1: 0,
                x2: 0,
                y1: sumY - sumAmp * 1.25,
                y2: sumY + sumAmp * 1.25,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: 0, stopColor: "#fff", stopOpacity: 1 }),
                  /* @__PURE__ */ jsx("stop", { offset: 0.5, stopColor: "#fff", stopOpacity: 0.05 }),
                  /* @__PURE__ */ jsx("stop", { offset: 1, stopColor: "#fff", stopOpacity: 1 })
                ]
              }
            ),
            /* @__PURE__ */ jsx("mask", { id: `${gid}m`, maskUnits: "userSpaceOnUse", children: /* @__PURE__ */ jsx("rect", { width: W, height: H, fill: `url(#${gid}f)` }) })
          ] }),
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: waveX,
              x2: waveX + waveW * slotIn,
              y1: slotY,
              y2: slotY,
              stroke: p.base,
              strokeWidth: Math.max(1, u),
              opacity: slotO
            }
          ),
          harmonics.map((n, i) => {
            const drawAt = ROW_DRAW_AT + i * ROW_STAGGER;
            const prog = interpolate(t, [drawAt, drawAt + ROW_DRAW_DUR], [0, 1], {
              ...CLAMP,
              easing: DRAW
            });
            if (prog <= 0) return null;
            const o = interpolate(
              t,
              [mergeStart(i) + MERGE_DUR * 0.6, mergeStart(i) + MERGE_DUR],
              [1, 0],
              CLAMP
            );
            if (o <= 0) return null;
            return /* @__PURE__ */ jsx(
              "path",
              {
                d: wavePath(
                  waveX,
                  waveW,
                  slotIndexY(rowIndex(i)),
                  amp,
                  (th) => Math.sin(n * (th + PHASE)) / n,
                  periods,
                  prog,
                  samples
                ),
                fill: "none",
                stroke: p.hair,
                strokeWidth: 1.4 * u,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                opacity: o
              },
              n
            );
          }),
          fillO > 0 && /* @__PURE__ */ jsx(
            "path",
            {
              d: `${wavePath(sumX, sumW, sumY, sumAmp, sumFn, periods, 1, samples)}L${(sumX + sumW).toFixed(2)} ${sumY.toFixed(2)}L${sumX.toFixed(2)} ${sumY.toFixed(2)}Z`,
              fill: `url(#${gid}s)`,
              opacity: fillO,
              mask: `url(#${gid}m)`
            }
          ),
          sumO > 0 && /* @__PURE__ */ jsx(
            "path",
            {
              d: wavePath(sumX, sumW, sumY, sumAmp, sumFn, periods, 1, samples),
              fill: "none",
              stroke: `url(#${gid}s)`,
              strokeWidth: sumStroke,
              strokeLinecap: "round",
              strokeLinejoin: "round",
              opacity: sumO
            }
          )
        ]
      }
    ),
    harmonics.map((n, i) => {
      const drawAt = ROW_DRAW_AT + i * ROW_STAGGER;
      const a = interpolate(t, [drawAt + 2, drawAt + 14], [0, 1], {
        ...CLAMP,
        easing: EASE_OUT
      });
      const out = interpolate(
        t,
        [mergeStart(i), mergeStart(i) + 8],
        [1, 0],
        CLAMP
      );
      return /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            left: blockX,
            top: slotIndexY(rowIndex(i)) - 12 * u,
            width: labelCol - 14 * u,
            textAlign: "right",
            fontFamily: sans,
            fontWeight: 400,
            fontSize: 15 * u,
            lineHeight: `${24 * u}px`,
            color: p.muted,
            fontVariantNumeric: "tabular-nums",
            opacity: a * out,
            transform: `translateX(${(1 - a) * -8 * u}px)`
          },
          children: [
            n,
            "×"
          ]
        },
        n
      );
    }),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: blockX,
          top: slotY - 16 * u,
          width: labelCol - 14 * u,
          textAlign: "right",
          fontFamily: sans,
          fontWeight: 400,
          fontSize: 22 * u,
          lineHeight: `${32 * u}px`,
          color: accent,
          opacity: slotO,
          transform: `translateX(${(1 - slotIn) * 10 * u}px)`
        },
        children: "Σ"
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: capX,
          top: capY,
          transform: `translateX(${-50 * fin}%)`,
          display: "flex",
          whiteSpace: "nowrap",
          fontFamily: sans,
          fontWeight: 400,
          fontSize: 15 * u,
          lineHeight: `${24 * u}px`,
          color: p.muted,
          fontVariantNumeric: "tabular-nums"
        },
        children: harmonics.map((n, i) => {
          const a = interpolate(
            t,
            [mergeStart(i) + MERGE_DUR * 0.6, mergeStart(i) + MERGE_DUR + 4],
            [0, 1],
            { ...CLAMP, easing: EASE_OUT }
          );
          return /* @__PURE__ */ jsxs(
            "span",
            {
              style: {
                opacity: a,
                transform: `translateY(${(1 - a) * 6 * u}px)`,
                display: "inline-block"
              },
              children: [
                i ? /* @__PURE__ */ jsx("span", { style: { padding: `0 ${8 * u}px` }, children: "+" }) : null,
                n,
                "×"
              ]
            },
            n
          );
        })
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: finY + 162 * u,
          textAlign: "center",
          fontFamily: display,
          fontWeight: 400,
          fontSize: 60 * u,
          lineHeight: 1.05,
          letterSpacing: "-0.02em",
          color: p.fg,
          textWrap: "balance",
          opacity: titleA,
          transform: `translateY(${(1 - titleA) * 18 * u}px)`
        },
        children: sentence ? /* @__PURE__ */ jsxs(Fragment, { children: [
          sentence[1],
          " ",
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                ...inkText,
                fontStyle: "italic",
                paddingRight: "0.08em"
              },
              children: sentence[2]
            }
          )
        ] }) : title
      }
    ),
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 80% 80% at 50% 50%, transparent 62%, ${p.bg} 100%)`,
          opacity: 0.6
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  FourierSum
};
