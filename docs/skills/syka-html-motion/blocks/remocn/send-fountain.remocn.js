/*
 * Send Fountain: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/send-fountain
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, Onest) y el cuadro lo da el playhead.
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

// fuente:Onest
import { cargarFuente as cargarFuente3 } from "./isla/fuentes";
var loadFont3 = (estilo, opciones) => cargarFuente3("Onest", estilo, opciones);
var fontFamily3 = loadFont3().fontFamily;

// ../references/remocn/registry/remocn/send-fountain/index.tsx
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { GshGround } from "./isla/gsh";
import { jsx, jsxs } from "react/jsx-runtime";
var onest = loadFont3("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var mono = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
loadFont2("normal", { weights: ["600"], subsets: ["latin"] });
var REMOCN_R_PATH = "M 0.01 0.81 C 0.01 1.73, 0.36 2.79, 1.09 4.13 C 4.91 11.04, 13.45 17.16, 21.7 18.9 C 22.94 19.16, 23.18 19.16, 51.39 19.27 C 76.07 19.36, 80.02 19.4, 81.32 19.57 C 89.89 20.69, 96.2 24.68, 99.38 31.01 C 103.19 38.56, 102.53 50.1, 97.91 57.07 C 94.66 61.96, 89.68 64.99, 83.26 66 C 82.81 66.07, 70.18 66.83, 55.2 67.69 C 24.82 69.43, 27.03 69.23, 24.18 70.4 C 19.9 72.15, 14.84 75.7, 10.65 79.89 C 4.86 85.68, 1.3 91.91, 0.25 98.13 C 0.12 98.85, 0.08 103.13, 0.04 116.66 L 0 134.26 9.5 134.26 L 19 134.26 19.05 119.41 C 19.1 103.27, 19.08 103.82, 19.82 101.04 C 21.79 93.65, 27.86 88.75, 36.45 87.63 C 37.23 87.53, 39.41 87.5, 43.57 87.53 C 50.12 87.59, 50.75 87.65, 53.22 88.45 C 56.61 89.56, 59.67 91.86, 62.02 95.07 C 62.52 95.76, 69.35 103.85, 77.2 113.07 C 85.04 122.28, 91.63 130.04, 91.85 130.32 C 92.07 130.59, 92.5 131.34, 92.82 131.97 C 93.52 133.35, 94.11 133.93, 95.06 134.13 C 95.5 134.23, 98.97 134.26, 106.36 134.23 L 117.01 134.19 100.82 113.07 C 91.91 101.45, 84.52 91.78, 84.39 91.57 C 83.36 89.89, 83.66 87.53, 85.09 86 C 85.79 85.25, 86.36 84.94, 88.07 84.38 C 96.18 81.72, 104.15 76.62, 109.97 70.36 C 120.59 58.93, 124.06 44.32, 119.44 30.43 C 114.59 15.81, 101.93 4.02, 87.64 0.83 C 83.93 0.01, 88.09 0.08, 41.85 0.04 L 0.01 0 0.01 0.81 Z";
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var MOVE = Easing.bezier(0.65, 0, 0.35, 1);
var SWAY = Easing.bezier(0.45, 0, 0.55, 1);
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var B = {
  bar: -6,
  cursor: -4,
  press: 14,
  flip: 16,
  eject: [19, 24, 28, 32, 35, 38],
  rise: 22,
  riseEnd: 76,
  snap: 68,
  chrome: 72,
  avatars: 80,
  data: 86,
  live: 100,
  end: 144
};
var SEND_FOUNTAIN_DURATION = B.end;
var ramp = (f, start, dur, easing = ENTER) => interpolate(f, [start, start + dur], [0, 1], {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
  easing
});
var mix = (a, b, t) => a + (b - a) * t;
var ORDER = ["chart", "hero", "stat", "icon", "sketch", "cover"];
var LANDSCAPE = {
  stageW: 1280,
  stageH: 720,
  u: 1,
  bar: { cx: 640, cy: 390, w: 780, h: 92, btn: 62 },
  rise: 520,
  win: { x: 140, y: 76, w: 1e3, h: 584 },
  top: 48,
  slots: {
    hero: { x: 14, y: 62, w: 470, h: 300 },
    stat: { x: 14, y: 376, w: 470, h: 194 },
    chart: { x: 498, y: 62, w: 488, h: 236 },
    icon: { x: 498, y: 312, w: 154, h: 258 },
    sketch: { x: 665, y: 312, w: 154, h: 258 },
    cover: { x: 832, y: 312, w: 154, h: 258 }
  },
  cloud: {
    chart: { x: 500, y: 200, s: 0.72, r: -5 },
    hero: { x: 820, y: 210, s: 0.62, r: 4 },
    stat: { x: 610, y: 370, s: 0.66, r: 3 },
    icon: { x: 905, y: 420, s: 0.88, r: -7 },
    sketch: { x: 360, y: 440, s: 0.85, r: 6 },
    cover: { x: 735, y: 545, s: 0.82, r: -3 }
  }
};
var PORTRAIT = {
  stageW: 1080,
  stageH: 1920,
  u: 1.7,
  bar: { cx: 540, cy: 1080, w: 940, h: 132, btn: 92 },
  rise: 1e3,
  win: { x: 70, y: 250, w: 940, h: 1420 },
  top: 82,
  slots: {
    hero: { x: 20, y: 100, w: 900, h: 500 },
    chart: { x: 20, y: 620, w: 900, h: 340 },
    stat: { x: 20, y: 980, w: 440, h: 420 },
    icon: { x: 480, y: 980, w: 210, h: 236 },
    sketch: { x: 710, y: 980, w: 210, h: 236 },
    cover: { x: 480, y: 1236, w: 440, h: 164 }
  },
  cloud: {
    chart: { x: 390, y: 330, s: 0.74, r: -5 },
    hero: { x: 720, y: 600, s: 0.56, r: 4 },
    stat: { x: 330, y: 820, s: 0.72, r: 3 },
    icon: { x: 820, y: 960, s: 0.95, r: -7 },
    sketch: { x: 250, y: 1200, s: 0.95, r: 6 },
    cover: { x: 640, y: 1330, s: 0.8, r: -3 }
  }
};
var tokens = (dark) => dark ? {
  dark,
  ink: "#eef4f3",
  soft: "rgba(232,242,240,0.7)",
  muted: "rgba(232,242,240,0.46)",
  hair: "rgba(255,255,255,0.09)",
  win: "linear-gradient(180deg, rgba(22,29,30,0.94) 0%, rgba(11,15,16,0.96) 100%)",
  card: "linear-gradient(180deg, #1b2324 0%, #121819 100%)",
  bar: "linear-gradient(180deg, rgba(28,36,37,0.9) 0%, rgba(15,20,21,0.94) 100%)",
  btn: "#f2f5f4",
  arrow: "#0b0f10",
  shadow: "2,10,12",
  far: "rgba(2,8,9,0.55)"
} : {
  dark,
  ink: "#121716",
  soft: "rgba(18,23,22,0.68)",
  muted: "rgba(18,23,22,0.46)",
  hair: "rgba(18,30,28,0.1)",
  win: "linear-gradient(180deg, #fbfcfb 0%, #f4f6f5 100%)",
  card: "linear-gradient(180deg, #ffffff 0%, #f9faf9 100%)",
  bar: "linear-gradient(180deg, #ffffff 0%, #f8faf9 100%)",
  btn: "#121616",
  arrow: "#ffffff",
  shadow: "30,60,56",
  far: "rgba(30,60,56,0.18)"
};
var surfaceShadow = (t, lift) => t.dark ? `inset 0 1px 0 rgba(255,255,255,0.07), 0 2px 4px rgba(0,0,0,0.3), 0 ${12 + 22 * lift}px ${30 + 40 * lift}px rgba(${t.shadow},0.45), 0 ${40 + 50 * lift}px ${90 + 60 * lift}px rgba(${t.shadow},0.5)` : `inset 0 1px 0 #fff, 0 1px 2px rgba(${t.shadow},0.08), 0 ${12 + 20 * lift}px ${28 + 36 * lift}px rgba(${t.shadow},0.12), 0 ${36 + 44 * lift}px ${80 + 60 * lift}px rgba(${t.shadow},0.14)`;
function RemocnR({ height, color }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      viewBox: "0 0 124.06 134.26",
      height,
      width: height * 124.06 / 134.26,
      style: { display: "block" },
      "aria-hidden": true,
      children: /* @__PURE__ */ jsx("path", { fill: color, d: REMOCN_R_PATH })
    }
  );
}
function CardShell({
  w,
  h,
  t,
  u,
  bg,
  children
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "relative",
        width: w,
        height: h,
        borderRadius: 14 * u,
        background: bg ?? t.card,
        border: `1px solid ${t.hair}`,
        overflow: "hidden"
      },
      children
    }
  );
}
function ChartCard({
  w,
  h,
  t,
  u,
  accent,
  grow
}) {
  const bars = Array.from({ length: 16 }, (_, i) => {
    const a = 0.28 + 0.55 * random(`sf-bar-a-${i}`) + i * 0.012;
    const b = Math.min(0.96, a + 0.06 + 0.16 * random(`sf-bar-b-${i}`));
    return { id: `bar-${i}`, v: mix(a, b, grow), last: i === 15 };
  });
  const pad = 18 * u;
  return /* @__PURE__ */ jsx(
    CardShell,
    {
      w,
      h,
      t,
      u,
      bg: "linear-gradient(180deg, #171c22 0%, #0f1318 100%)",
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            inset: pad,
            display: "flex",
            flexDirection: "column",
            gap: 10 * u
          },
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between"
                },
                children: [
                  /* @__PURE__ */ jsx("div", { style: { fontSize: 19 * u, color: "#eef1f6" }, children: "Signups" }),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        fontFamily: mono.fontFamily,
                        fontSize: 16 * u,
                        color: "rgba(238,241,246,0.5)"
                      },
                      children: "last 16 days"
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  flex: 1,
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 6 * u,
                  borderBottom: "1px solid rgba(255,255,255,0.1)",
                  paddingBottom: 2
                },
                children: bars.map((b) => /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      flex: 1,
                      height: `${b.v * 100}%`,
                      borderRadius: `${3 * u}px ${3 * u}px 1px 1px`,
                      background: b.last ? accent : "linear-gradient(180deg, #a3adff 0%, #6c78f0 100%)",
                      opacity: b.last ? 1 : 0.92
                    }
                  },
                  b.id
                ))
              }
            ),
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  gap: 8 * u,
                  fontSize: 16 * u,
                  color: "rgba(238,241,246,0.6)"
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        width: 8 * u,
                        height: 8 * u,
                        borderRadius: 99,
                        background: "#8f9bff"
                      }
                    }
                  ),
                  "New accounts",
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        width: 8 * u,
                        height: 8 * u,
                        borderRadius: 99,
                        background: accent,
                        marginLeft: 10 * u
                      }
                    }
                  ),
                  "Today"
                ]
              }
            )
          ]
        }
      )
    }
  );
}
function HeroCard({
  w,
  h,
  t,
  u,
  src,
  title,
  progress
}) {
  const pad = 18 * u;
  return /* @__PURE__ */ jsxs(CardShell, { w, h, t, u, children: [
    /* @__PURE__ */ jsx(
      Img,
      {
        src,
        alt: "",
        style: {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover"
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)"
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: pad,
          right: pad,
          bottom: pad,
          display: "flex",
          alignItems: "center",
          gap: 14 * u,
          color: "#fff"
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 42 * u,
                height: 42 * u,
                borderRadius: 99,
                background: "rgba(255,255,255,0.2)",
                border: "1px solid rgba(255,255,255,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              },
              children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 24 24", width: 18 * u, height: 18 * u, "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { d: "M8 5.5v13l10.5-6.5z", fill: "#fff" }) })
            }
          ),
          /* @__PURE__ */ jsxs("div", { style: { flex: 1, display: "flex", flexDirection: "column" }, children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 19 * u
                },
                children: [
                  /* @__PURE__ */ jsx("span", { children: title }),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        fontFamily: mono.fontFamily,
                        fontSize: 16 * u,
                        opacity: 0.75
                      },
                      children: "0:42"
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  marginTop: 9 * u,
                  height: 3 * u,
                  borderRadius: 9,
                  background: "rgba(255,255,255,0.28)",
                  overflow: "hidden"
                },
                children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      width: `${progress * 100}%`,
                      height: "100%",
                      background: "#fff"
                    }
                  }
                )
              }
            )
          ] })
        ]
      }
    )
  ] });
}
function StatCard({
  w,
  h,
  t,
  u,
  accent,
  value,
  label,
  delta
}) {
  const pad = 20 * u;
  const pts = Array.from({ length: 12 }, (_, i) => {
    const y = 0.75 - i * 0.045 - 0.18 * random(`sf-spark-${i}`);
    return `${i / 11 * 100},${Math.max(0.05, y) * 40}`;
  }).join(" ");
  const tall = h > w * 0.7;
  const big = tall ? w * 0.2 : Math.min(h * 0.36, w * 0.17);
  const spark = (sw, sh) => /* @__PURE__ */ jsxs(
    "svg",
    {
      viewBox: "0 0 100 40",
      preserveAspectRatio: "none",
      width: sw,
      height: sh,
      style: { overflow: "visible", display: "block" },
      "aria-hidden": true,
      children: [
        /* @__PURE__ */ jsx(
          "polygon",
          {
            points: `0,40 ${pts} 100,40`,
            fill: `color-mix(in oklab, ${accent} ${tall ? 16 : 0}%, transparent)`
          }
        ),
        /* @__PURE__ */ jsx(
          "polyline",
          {
            points: pts,
            fill: "none",
            stroke: accent,
            strokeWidth: 2,
            vectorEffect: "non-scaling-stroke",
            strokeLinejoin: "round",
            strokeLinecap: "round"
          }
        )
      ]
    }
  );
  return /* @__PURE__ */ jsx(CardShell, { w, h, t, u, children: /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        inset: pad,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    fontSize: 16 * u,
                    color: t.soft
                  },
                  children: label
                }
              ),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    fontSize: 16 * u,
                    color: accent,
                    padding: `${3 * u}px ${10 * u}px`,
                    borderRadius: 99,
                    background: `color-mix(in oklab, ${accent} 14%, transparent)`
                  },
                  children: delta
                }
              )
            ]
          }
        ),
        tall ? spark(w - pad * 2, h * 0.34) : null,
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 16 * u
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    fontSize: big,
                    fontWeight: 300,
                    letterSpacing: "-0.04em",
                    lineHeight: 0.9,
                    color: t.ink,
                    fontVariantNumeric: "tabular-nums"
                  },
                  children: value
                }
              ),
              tall ? null : spark(Math.min(w * 0.32, 180 * u), big * 0.6)
            ]
          }
        )
      ]
    }
  ) });
}
function IconCard({
  w,
  h,
  t,
  u,
  accent
}) {
  const tile = Math.min(w * 0.5, h * 0.4);
  return /* @__PURE__ */ jsx(CardShell, { w, h, t, u, children: /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14 * u
      },
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              width: tile,
              height: tile,
              borderRadius: tile * 0.26,
              background: `linear-gradient(160deg, color-mix(in oklab, ${accent} 70%, white) 0%, ${accent} 55%, color-mix(in oklab, ${accent} 70%, black) 100%)`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4), 0 10px 24px color-mix(in oklab, ${accent} 40%, transparent)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            },
            children: /* @__PURE__ */ jsx(RemocnR, { height: tile * 0.48, color: "#fff" })
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { textAlign: "center" }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 17 * u, color: t.ink }, children: "App icon" }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontFamily: mono.fontFamily,
                fontSize: 16 * u,
                color: t.muted,
                marginTop: 3 * u
              },
              children: "1024 px"
            }
          )
        ] })
      ]
    }
  ) });
}
function SketchCard({
  w,
  h,
  t,
  u
}) {
  const j = (k, a = 3) => (random(`sf-sk-${k}`) - 0.5) * a;
  const line = (x1, y1, x2, y2, k) => `M ${x1 + j(`${k}a`)} ${y1 + j(`${k}b`)} Q ${(x1 + x2) / 2 + j(`${k}c`, 5)} ${(y1 + y2) / 2 + j(`${k}d`, 5)} ${x2 + j(`${k}e`)} ${y2 + j(`${k}f`)}`;
  const paths = [
    line(12, 12, 88, 13, "t"),
    line(88, 13, 87, 88, "r"),
    line(87, 88, 13, 87, "b"),
    line(13, 87, 12, 12, "l"),
    line(12, 24, 88, 25, "h"),
    line(20, 34, 80, 34, "i1"),
    line(80, 34, 80, 58, "i2"),
    line(80, 58, 20, 58, "i3"),
    line(20, 58, 20, 34, "i4"),
    line(20, 34, 80, 58, "x1"),
    line(80, 34, 20, 58, "x2"),
    line(20, 67, 70, 67, "c1"),
    line(20, 75, 56, 75, "c2")
  ];
  return /* @__PURE__ */ jsxs(
    CardShell,
    {
      w,
      h,
      t,
      u,
      bg: "linear-gradient(180deg, #ecebe6 0%, #e2e0da 100%)",
      children: [
        /* @__PURE__ */ jsxs(
          "svg",
          {
            viewBox: "0 0 100 100",
            preserveAspectRatio: "none",
            style: {
              position: "absolute",
              left: "10%",
              top: "8%",
              width: "80%",
              height: "66%"
            },
            "aria-hidden": true,
            children: [
              paths.map((d) => /* @__PURE__ */ jsx(
                "path",
                {
                  d,
                  fill: "none",
                  stroke: "#3b3a36",
                  strokeWidth: 1.6,
                  vectorEffect: "non-scaling-stroke",
                  strokeLinecap: "round"
                },
                d
              )),
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: 30,
                  cy: 18.5,
                  r: 2.2,
                  fill: "none",
                  stroke: "#3b3a36",
                  strokeWidth: 1.4,
                  vectorEffect: "non-scaling-stroke"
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
              left: 14 * u,
              right: 14 * u,
              bottom: 14 * u,
              fontSize: 17 * u,
              color: "#2b2a27"
            },
            children: "Wireframe"
          }
        )
      ]
    }
  );
}
function CoverCard({
  w,
  h,
  t,
  u,
  src
}) {
  return /* @__PURE__ */ jsxs(CardShell, { w, h, t, u, children: [
    /* @__PURE__ */ jsx(
      Img,
      {
        src,
        alt: "",
        style: {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "72% 50%"
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)"
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 14 * u,
          bottom: 14 * u,
          fontSize: 17 * u,
          color: "#fff"
        },
        children: "Cover"
      }
    )
  ] });
}
function Cursor({ size }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      style: {
        display: "block",
        filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.35))"
      },
      "aria-hidden": true,
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d: "M5 3.2v15.6l4.3-4.1 2.7 6.1 2.6-1.1-2.7-6h6z",
          fill: "#0d0f10",
          stroke: "#fff",
          strokeWidth: 1.4,
          strokeLinejoin: "round"
        }
      )
    }
  );
}
var AVATARS = [
  { id: "m", initial: "M", color: "#f3b04d", card: 0 },
  { id: "j", initial: "J", color: "#56cdb4", card: 1 },
  { id: "k", initial: "K", color: "#a493ff", card: 2 }
];
var LIGHT_GROUND = {
  kind: "mist",
  background: "#eef4f1",
  colors: ["#ffffff", "#e2f3ec", "#bfe7dc", "#7fcabd"],
  blur: 0.7,
  warp: 0.5,
  grain: 0.2,
  seed: 31
};
function SendFountain({
  theme = "dark",
  accent = "#ff5a1f",
  prompt = "Build a launch dashboard for the v2 release",
  appTitle = "Launch board",
  heroTitle = "Launch film",
  stat = 47200,
  statLabel = "Weekly active",
  statDelta = "+18%",
  images = [
    staticFile("templates/launch-anything/horizon.jpg"),
    staticFile("templates/product-showcase/sculpture.jpg")
  ],
  ground,
  groundParams
}) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const dark = theme === "dark";
  const t = tokens(dark);
  const portrait = height > width * 1.2;
  const L = portrait ? PORTRAIT : LANDSCAPE;
  const { u } = L;
  const sc = width / L.stageW;
  const camT = ramp(frame, B.rise, B.riseEnd - B.rise, MOVE);
  const camY = camT * L.rise;
  const push = 1 + 0.03 * ramp(frame, B.snap, B.end - B.snap, SWAY);
  const open = ramp(frame, -4, 40, MOVE);
  const zoom = mix(1.22, 1, open);
  const barIn = spring({ frame: frame - B.bar, fps, config: HEAVY });
  const barY = L.bar.cy + camY + mix(60 * u, 0, barIn);
  const btnX = L.bar.cx + L.bar.w / 2 - L.bar.h / 2 + 0;
  const btnY = barY;
  const curIn = spring({
    frame: frame - B.cursor,
    fps,
    config: HEAVY,
    durationInFrames: 20
  });
  const press = ramp(frame, B.press, 3) * (1 - ramp(frame, B.press + 3, 6));
  const flip = ramp(frame, B.flip, 4);
  const flash = ramp(frame, B.flip, 3) * (1 - ramp(frame, B.flip + 4, 14));
  const release = spring({ frame: frame - B.press - 4, fps, config: CHIP });
  const btnScale = 1 - 0.12 * press + 0.06 * Math.sin(Math.PI * release) * flip;
  const curX = mix(btnX + 190 * u, btnX + 8 * u, curIn);
  const curY = mix(btnY + 150 * u, btnY + 10 * u, curIn) + 3 * u * press;
  const caretOn = Math.floor(frame / 9) % 2 === 0 && frame < B.press;
  const winX = L.win.x;
  const winY = L.win.y;
  const chromeIn = ramp(frame, B.chrome, 16);
  const liveIn = spring({ frame: frame - B.live, fps, config: CHIP });
  const dataT = ramp(frame, B.data, 30, MOVE);
  const statValue = Math.round(mix(stat, stat + 312, dataT));
  const heroProg = 0.18 + 0.2 * ramp(frame, B.snap, B.end - B.snap, SWAY);
  const cardPos = (id, i, f) => {
    const e = B.eject[i];
    const c = L.cloud[id];
    const slot = L.slots[id];
    const sx = btnX;
    const sy = L.bar.cy + ramp(e, B.rise, B.riseEnd - B.rise, MOVE) * L.rise;
    const p = spring({ frame: f - e, fps, config: CARD });
    const ps = spring({ frame: f - e, fps, config: CHIP });
    const cx = sx + (c.x - sx) * 0.2;
    const cy = Math.min(sy, c.y) - 170 * u;
    const bz = (a, m, b, k) => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * m + k * k * b;
    const drift = 22 * u * ramp(f, e + 8, B.snap - e, SWAY);
    let x = bz(sx, cx, c.x, p);
    let y = bz(sy, cy, c.y, p) - drift;
    let s = mix(0.16, c.s, ps);
    let r = mix(i % 2 === 0 ? -22 : 22, c.r, p);
    const q = spring({ frame: f - B.snap - i * 2, fps, config: CARD });
    const tx = winX + slot.x + slot.w / 2;
    const ty = winY + slot.y + slot.h / 2;
    x = mix(x, tx, q);
    y = mix(y, ty, q);
    s = mix(s, 1, q);
    r = mix(r, 0, q);
    return { x, y, s, r, q, on: f >= e };
  };
  const resolvedGround = ground ?? (dark ? "riptide" : void 0);
  const resolvedParams = groundParams ?? (dark ? void 0 : LIGHT_GROUND);
  const renderCard = (id, w, h) => {
    switch (id) {
      case "chart":
        return /* @__PURE__ */ jsx(ChartCard, { w, h, t, u, accent, grow: dataT });
      case "hero":
        return /* @__PURE__ */ jsx(
          HeroCard,
          {
            w,
            h,
            t,
            u,
            src: images[0],
            title: heroTitle,
            progress: heroProg
          }
        );
      case "stat":
        return /* @__PURE__ */ jsx(
          StatCard,
          {
            w,
            h,
            t,
            u,
            accent,
            value: statValue.toLocaleString("en-US"),
            label: statLabel,
            delta: statDelta
          }
        );
      case "icon":
        return /* @__PURE__ */ jsx(IconCard, { w, h, t, u, accent });
      case "sketch":
        return /* @__PURE__ */ jsx(SketchCard, { w, h, t, u });
      default:
        return /* @__PURE__ */ jsx(CoverCard, { w, h, t, u, src: images[1] ?? images[0] });
    }
  };
  const topH = L.top;
  const avSize = 30 * u;
  const avRight = winX + L.win.w - (16 + 84 + 14 + 66 + 16) * u - avSize / 2;
  const avSlotX = (k) => avRight - (2 - k) * avSize * 0.72;
  const avSlotY = winY + topH / 2;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { fontFamily: onest.fontFamily, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          transform: `translateY(${camT * 0.08 * height}px) scale(1.24)`
        },
        children: /* @__PURE__ */ jsx(
          GshGround,
          {
            preset: resolvedGround,
            params: resolvedParams,
            timeOffset: 3,
            timeScale: 0.6
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: dark ? `linear-gradient(180deg, rgba(2,8,9,${0.15 + 0.35 * camT}) 0%, rgba(2,8,9,0) 60%)` : `linear-gradient(180deg, rgba(255,255,255,${0.1 + 0.25 * camT}) 0%, rgba(255,255,255,0) 60%)`
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          top: 0,
          width: L.stageW,
          height: L.stageH,
          transform: `scale(${sc})`,
          transformOrigin: "0 0"
        },
        children: /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              transform: `scale(${zoom})`,
              transformOrigin: `${L.bar.cx + L.bar.w * 0.2}px ${L.bar.cy}px`
            },
            children: /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  inset: 0,
                  transform: `scale(${push})`,
                  transformOrigin: `${L.stageW / 2}px ${winY + L.win.h / 2}px`
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: winX,
                        top: winY,
                        width: L.win.w,
                        height: L.win.h,
                        borderRadius: 20 * u,
                        background: t.win,
                        border: `1px solid ${t.hair}`,
                        boxShadow: surfaceShadow(t, 1),
                        opacity: chromeIn,
                        transform: `scale(${mix(1.04, 1, chromeIn)})`,
                        filter: chromeIn < 1 ? `blur(${(1 - chromeIn) * 8}px)` : ""
                      },
                      children: /* @__PURE__ */ jsxs(
                        "div",
                        {
                          style: {
                            position: "absolute",
                            left: 0,
                            right: 0,
                            top: 0,
                            height: topH,
                            borderBottom: `1px solid ${t.hair}`,
                            display: "flex",
                            alignItems: "center",
                            padding: `0 ${16 * u}px`,
                            gap: 14 * u
                          },
                          children: [
                            /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 7 * u }, children: ["a", "b", "c"].map((k) => /* @__PURE__ */ jsx(
                              "div",
                              {
                                style: {
                                  width: 11 * u,
                                  height: 11 * u,
                                  borderRadius: 99,
                                  border: `1px solid ${t.hair}`,
                                  background: dark ? "rgba(255,255,255,0.08)" : "rgba(18,23,22,0.08)"
                                }
                              },
                              k
                            )) }),
                            /* @__PURE__ */ jsxs(
                              "div",
                              {
                                style: {
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10 * u,
                                  marginLeft: 6 * u
                                },
                                children: [
                                  /* @__PURE__ */ jsx(
                                    "div",
                                    {
                                      style: {
                                        width: 24 * u,
                                        height: 24 * u,
                                        borderRadius: 7 * u,
                                        background: accent,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center"
                                      },
                                      children: /* @__PURE__ */ jsx(RemocnR, { height: 12 * u, color: "#fff" })
                                    }
                                  ),
                                  /* @__PURE__ */ jsx("span", { style: { fontSize: 17 * u, color: t.ink }, children: appTitle }),
                                  portrait ? null : /* @__PURE__ */ jsx(
                                    "span",
                                    {
                                      style: {
                                        fontFamily: mono.fontFamily,
                                        fontSize: 16 * u,
                                        color: t.muted
                                      },
                                      children: "/ v2"
                                    }
                                  )
                                ]
                              }
                            ),
                            !portrait ? /* @__PURE__ */ jsxs(
                              "div",
                              {
                                style: {
                                  marginLeft: "auto",
                                  marginRight: "auto",
                                  display: "flex",
                                  padding: 3,
                                  borderRadius: 9,
                                  border: `1px solid ${t.hair}`,
                                  fontSize: 16,
                                  color: t.muted
                                },
                                children: [
                                  /* @__PURE__ */ jsx("div", { style: { padding: "3px 12px" }, children: "Preview" }),
                                  /* @__PURE__ */ jsx(
                                    "div",
                                    {
                                      style: {
                                        padding: "3px 12px",
                                        borderRadius: 6,
                                        color: t.ink,
                                        background: dark ? "rgba(255,255,255,0.08)" : "rgba(18,23,22,0.06)"
                                      },
                                      children: "Board"
                                    }
                                  )
                                ]
                              }
                            ) : /* @__PURE__ */ jsx("div", { style: { marginLeft: "auto" } }),
                            /* @__PURE__ */ jsxs(
                              "div",
                              {
                                style: {
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 6 * u,
                                  fontSize: 16 * u,
                                  color: dark ? "#7af0c6" : "#118a63",
                                  padding: `${3 * u}px ${10 * u}px`,
                                  borderRadius: 99,
                                  background: dark ? "rgba(122,240,198,0.12)" : "rgba(17,138,99,0.1)",
                                  transform: `scale(${liveIn})`,
                                  opacity: Math.min(1, liveIn * 2)
                                },
                                children: [
                                  /* @__PURE__ */ jsx(
                                    "div",
                                    {
                                      style: {
                                        width: 7 * u,
                                        height: 7 * u,
                                        borderRadius: 99,
                                        background: "currentColor"
                                      }
                                    }
                                  ),
                                  "Live"
                                ]
                              }
                            ),
                            /* @__PURE__ */ jsx(
                              "div",
                              {
                                style: {
                                  fontSize: 16 * u,
                                  color: "#fff",
                                  background: accent,
                                  padding: `${5 * u}px ${14 * u}px`,
                                  borderRadius: 8 * u,
                                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)"
                                },
                                children: "Publish"
                              }
                            )
                          ]
                        }
                      )
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: L.bar.cx - L.bar.w / 2,
                        top: barY - L.bar.h / 2,
                        width: L.bar.w,
                        height: L.bar.h,
                        borderRadius: L.bar.h / 2,
                        background: t.bar,
                        border: `1px solid ${t.hair}`,
                        boxShadow: surfaceShadow(t, 0.4),
                        display: "flex",
                        alignItems: "center",
                        padding: `0 ${(L.bar.h - L.bar.btn) / 2}px 0 ${24 * u}px`,
                        gap: 16 * u,
                        opacity: barIn
                      },
                      children: [
                        /* @__PURE__ */ jsx(
                          "svg",
                          {
                            viewBox: "0 0 24 24",
                            width: 22 * u,
                            height: 22 * u,
                            "aria-hidden": true,
                            style: { flexShrink: 0 },
                            children: /* @__PURE__ */ jsx(
                              "path",
                              {
                                d: "M12 5v14M5 12h14",
                                stroke: t.muted,
                                strokeWidth: 1.5,
                                strokeLinecap: "round"
                              }
                            )
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "div",
                          {
                            style: {
                              flex: 1,
                              fontSize: 23 * u,
                              color: t.ink,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              display: "flex",
                              alignItems: "center"
                            },
                            children: [
                              prompt,
                              /* @__PURE__ */ jsx(
                                "span",
                                {
                                  style: {
                                    display: "inline-block",
                                    width: 2 * u,
                                    height: 24 * u,
                                    marginLeft: 3 * u,
                                    background: accent,
                                    opacity: caretOn ? 1 : 0
                                  }
                                }
                              )
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              width: L.bar.btn,
                              height: L.bar.btn,
                              flexShrink: 0,
                              borderRadius: L.bar.btn * 0.3,
                              background: flip > 0 ? accent : t.btn,
                              transform: `scale(${btnScale})`,
                              boxShadow: `0 0 0 ${flash * 18 * u}px color-mix(in oklab, ${accent} ${Math.round(flash * 30)}%, transparent), 0 ${8 * u}px ${20 * u}px color-mix(in oklab, ${flip > 0 ? accent : "#000"} ${30 + 20 * flip}%, transparent)`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center"
                            },
                            children: /* @__PURE__ */ jsx(
                              "svg",
                              {
                                viewBox: "0 0 24 24",
                                width: L.bar.btn * 0.46,
                                height: L.bar.btn * 0.46,
                                "aria-hidden": true,
                                children: /* @__PURE__ */ jsx(
                                  "path",
                                  {
                                    d: "M12 19V5M6 11l6-6 6 6",
                                    fill: "none",
                                    stroke: flip > 0 ? "#fff" : t.arrow,
                                    strokeWidth: 2,
                                    strokeLinecap: "round",
                                    strokeLinejoin: "round"
                                  }
                                )
                              }
                            )
                          }
                        )
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "svg",
                    {
                      width: 0,
                      height: 0,
                      style: { position: "absolute" },
                      "aria-hidden": true,
                      children: /* @__PURE__ */ jsx("defs", { children: ORDER.map((id, i) => {
                        const a = cardPos(id, i, frame);
                        const b = cardPos(id, i, frame - 1);
                        const vx = Math.abs(a.x - b.x);
                        const vy = Math.abs(a.y - b.y);
                        return /* @__PURE__ */ jsx(
                          "filter",
                          {
                            id: `sf-mb-${id}`,
                            x: "-20%",
                            y: "-30%",
                            width: "140%",
                            height: "160%",
                            children: /* @__PURE__ */ jsx(
                              "feGaussianBlur",
                              {
                                stdDeviation: `${Math.min(10, vx * 0.08)} ${Math.min(14, vy * 0.08)}`
                              }
                            )
                          },
                          id
                        );
                      }) })
                    }
                  ),
                  ORDER.map((id, i) => {
                    const pos = cardPos(id, i, frame);
                    if (!pos.on) return /* @__PURE__ */ jsx("div", {}, id);
                    const prev = cardPos(id, i, frame - 1);
                    const speed = Math.hypot(pos.x - prev.x, pos.y - prev.y);
                    const slot = L.slots[id];
                    const lift = 1 - pos.q;
                    return /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          left: pos.x - slot.w / 2,
                          top: pos.y - slot.h / 2,
                          width: slot.w,
                          height: slot.h,
                          transform: `rotate(${pos.r}deg) scale(${pos.s})`,
                          borderRadius: 14 * u,
                          boxShadow: lift > 0.02 ? `0 ${20 * lift * u}px ${44 * lift * u}px ${t.far}` : "none",
                          filter: speed > 6 ? `url(#sf-mb-${id})` : void 0
                        },
                        children: renderCard(id, slot.w, slot.h)
                      },
                      id
                    );
                  }),
                  AVATARS.map((a, k) => {
                    const id = ORDER[a.card];
                    const pos = cardPos(id, a.card, frame);
                    const slot = L.slots[id];
                    const pop = spring({
                      frame: frame - B.eject[a.card] - 5,
                      fps,
                      config: CHIP
                    });
                    const go = spring({
                      frame: frame - B.avatars - k * 3,
                      fps,
                      config: CARD
                    });
                    const ox = slot.w / 2 * pos.s - 6 * u;
                    const oy = -slot.h / 2 * pos.s + 6 * u;
                    const rad = pos.r * Math.PI / 180;
                    const rx = ox * Math.cos(rad) - oy * Math.sin(rad);
                    const ry = ox * Math.sin(rad) + oy * Math.cos(rad);
                    const x = mix(pos.x + rx, avSlotX(k), go);
                    const y = mix(pos.y + ry, avSlotY, go);
                    return /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          left: x - avSize / 2,
                          top: y - avSize / 2,
                          width: avSize,
                          height: avSize,
                          borderRadius: 99,
                          background: a.color,
                          border: `${2 * u}px solid ${dark ? "#121819" : "#ffffff"}`,
                          color: "#14110c",
                          fontSize: 14 * u,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transform: `scale(${pos.on ? pop : 0})`,
                          zIndex: 5 - k
                        },
                        children: a.initial
                      },
                      a.id
                    );
                  }),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: curX,
                        top: curY,
                        transform: `scale(${1 - 0.1 * press})`,
                        transformOrigin: "4px 3px",
                        opacity: ramp(frame, B.cursor, 6)
                      },
                      children: /* @__PURE__ */ jsx(Cursor, { size: 30 * u })
                    }
                  )
                ]
              }
            )
          }
        )
      }
    )
  ] });
}
var index_default = SendFountain;
export {
  SEND_FOUNTAIN_DURATION,
  SendFountain,
  index_default as default
};
