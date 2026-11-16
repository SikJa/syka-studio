/*
 * Versus Split: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/versus-split
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (BarlowCondensed -> Archivo Black, Manrope) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:BarlowCondensed
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("BarlowCondensed", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:Manrope
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("Manrope", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/versus-split/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: condensed } = loadFont("normal", {
  weights: ["500"],
  subsets: ["latin"]
});
var { fontFamily: condensedItalic } = loadFont("italic", {
  weights: ["500"],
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
var SPLIT_LEN = 10;
var VS_AT = 12;
var VS_LEN = 7;
var ROWS_AT = 26;
var ROW_GAP = 7;
var ROW_LEN = 9;
var LIGHT_DELAY = 10;
var LIGHT_LEN = 9;
var SLAM = Easing.bezier(0.22, 1, 0.36, 1);
var WIPE = Easing.bezier(0.55, 0, 0.25, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var HALO = ["#FFF4EC", "#FFB36B", "#E2457A", "#3D4DFF"];
var THEMES = {
  dark: {
    stage: "#0A0A0B",
    home: "#1E1E23",
    away: "#121215",
    awayOff: "#0E0E10",
    ink: "#F3F2EF",
    dim: "#86858C",
    off: "#47464D",
    plate: "#0A0A0B",
    plateInk: "#C9C8CE",
    seam: "#FFFFFF"
  },
  light: {
    stage: "#F5F4F0",
    home: "#E6E4DE",
    away: "#DDDBD4",
    awayOff: "#ECEAE5",
    ink: "#121214",
    dim: "#7E7D77",
    off: "#B9B7B0",
    plate: "#121214",
    plateInk: "#E9E8E3",
    seam: "#121214"
  }
};
function ramp(t, from, len) {
  return interpolate(t, [from, from + len], [0, 1], CLAMP);
}
function kick(d) {
  if (d < 0) return 0;
  if (d < 2) return d / 2;
  const k = Math.max(0, 1 - (d - 2) / 9);
  return k * k;
}
function VersusSplit({
  away = "The old way",
  homeLabel = "Challenger",
  awayLabel = "Title holder",
  stats = [
    { label: "Time to ship", home: "1 day", away: "3 weeks" },
    { label: "Cost", home: "$0", away: "$12K" },
    { label: "Revisions", home: "1 round", away: "7 rounds" }
  ],
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed + 2;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const u = Math.min(W / 1280, H / 720);
  const lean = 0.14 * H;
  const seamX = (y) => W / 2 + lean * (1 - 2 * y / H);
  const split = SLAM(ramp(t, 0, SPLIT_LEN));
  const leftDx = -(1 - split) * 0.75 * W;
  const rightDx = (1 - split) * 0.75 * W;
  const seamFlash = t >= SPLIT_LEN - 1 ? Math.max(0, 1 - (t - SPLIT_LEN + 1) / 8) : 0;
  const vs = SLAM(ramp(t, VS_AT, VS_LEN));
  const vsScale = 1.7 - 0.7 * vs;
  const vsOpacity = ramp(t, VS_AT, 3);
  const rowsEnd = ROWS_AT + (stats.length - 1) * ROW_GAP + ROW_LEN;
  const lightAt = rowsEnd + LIGHT_DELAY;
  const light = WIPE(ramp(t, lightAt, LIGHT_LEN));
  const dimP = ramp(t, lightAt + 3, 6);
  const bump = Math.max(
    kick(t - SPLIT_LEN + 1),
    kick(t - VS_AT - 4),
    0.6 * kick(t - lightAt - LIGHT_LEN + 2)
  );
  const camScale = 1 + 0.02 * bump;
  const edgeW = 14 * u;
  const reach = W / 2 + lean + edgeW;
  const frontAt = (y) => seamX(y) - reach + light * (reach + 30 * u);
  const lit = (x, y) => light > 0 && frontAt(y) > x;
  const leftPoly = `polygon(0 0, ${seamX(0)}px 0, ${seamX(H)}px ${H}px, 0 ${H}px)`;
  const rightPoly = `polygon(${seamX(0)}px 0, ${W}px 0, ${W}px ${H}px, ${seamX(H)}px ${H}px)`;
  const f0 = frontAt(0);
  const fH = frontAt(H);
  const lightPoly = `polygon(0 0, ${f0}px 0, ${fH}px ${H}px, 0 ${H}px)`;
  const edgePoly = `polygon(${f0 - edgeW}px 0, ${f0}px 0, ${fH}px ${H}px, ${fH - edgeW}px ${H}px)`;
  const drift = interpolate(t, [lightAt, lightAt + 60], [0, 8], CLAMP);
  const haloGround = [
    `radial-gradient(70% 55% at ${8 + drift}% 104%, ${HALO[1]}f0 0%, transparent 70%)`,
    `radial-gradient(60% 60% at ${58 - drift}% 78%, ${HALO[2]}e6 0%, transparent 72%)`,
    `radial-gradient(60% 50% at 10% 0%, #6E7BFFcc 0%, transparent 70%)`,
    `linear-gradient(165deg, ${HALO[3]} 0%, #2A2FB8 55%, #3A1F7A 100%)`
  ].join(", ");
  const nameY = 0.175 * H;
  const vsY = 0.375 * H;
  const homeCx = 0.25 * W;
  const awayCx = 0.755 * W;
  const labelFs = 20 * u;
  const homeNameInk = lit(homeCx, nameY) ? "#FFFFFF" : c.ink;
  const homeLabelInk = lit(homeCx, nameY) ? "#FFFFFFcc" : c.dim;
  const awayInk = dimP > 0.5 ? c.off : c.ink;
  const rowTop = 0.575 * H;
  const rowStep = Math.min(
    0.12 * H,
    (0.95 * H - rowTop) / Math.max(1, stats.length)
  );
  const valueFs = 78 * u;
  const plateW = 210 * u;
  const plateH = 42 * u;
  const valueGap = plateW / 2 + 26 * u;
  const label = (text, ink) => /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        fontFamily: condensed,
        fontWeight: 500,
        fontSize: labelFs,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: ink,
        lineHeight: 1,
        marginBottom: 14 * u
      },
      children: text
    }
  );
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: c.stage, overflow: "hidden" }, children: /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        transform: `scale(${camScale})`,
        transformOrigin: "50% 50%"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              transform: `translateX(${leftDx}px)`
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    inset: 0,
                    clipPath: leftPoly,
                    background: c.home
                  },
                  children: light > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          inset: 0,
                          clipPath: lightPoly,
                          background: haloGround
                        }
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          inset: 0,
                          clipPath: edgePoly,
                          background: HALO[0],
                          opacity: 1 - light
                        }
                      }
                    )
                  ] }) : null
                }
              ),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: homeCx - 0.24 * W,
                    width: 0.48 * W,
                    top: nameY - 60 * u,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center"
                  },
                  children: [
                    label(homeLabel, homeLabelInk),
                    /* @__PURE__ */ jsx(RemocnLogo, { fontSize: 80 * u, color: homeNameInk })
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              transform: `translateX(${rightDx}px)`
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    inset: 0,
                    clipPath: rightPoly,
                    background: dimP > 0 ? c.awayOff : c.away
                  }
                }
              ),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: awayCx - 0.24 * W,
                    width: 0.48 * W,
                    top: nameY - 60 * u,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center"
                  },
                  children: [
                    label(awayLabel, dimP > 0.5 ? c.off : c.dim),
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          fontFamily: condensed,
                          fontWeight: 500,
                          fontSize: 92 * u,
                          lineHeight: 0.84,
                          letterSpacing: "0.005em",
                          textTransform: "uppercase",
                          color: awayInk,
                          whiteSpace: "nowrap"
                        },
                        children: away
                      }
                    )
                  ]
                }
              )
            ]
          }
        ),
        seamFlash > 0 ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              clipPath: `polygon(${seamX(0) - 5 * u}px 0, ${seamX(0) + 5 * u}px 0, ${seamX(H) + 5 * u}px ${H}px, ${seamX(H) - 5 * u}px ${H}px)`,
              background: c.seam,
              opacity: seamFlash
            }
          }
        ) : null,
        stats.map((s, i) => {
          const at = ROWS_AT + i * ROW_GAP;
          const p = SLAM(ramp(t, at, ROW_LEN));
          const op = ramp(t, at, 3);
          const plate = SLAM(ramp(t, at, 5));
          const y = rowTop + (i + 0.5) * rowStep;
          const sx = seamX(y);
          const homeX = sx - valueGap;
          const awayX = sx + valueGap;
          const homeInk = lit(homeX - 60 * u, y) ? "#FFFFFF" : c.ink;
          const awayValInk = dimP > 0.5 ? c.off : c.ink;
          return /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  right: W - homeX,
                  top: y - valueFs / 2,
                  height: valueFs,
                  display: "flex",
                  alignItems: "center",
                  transform: `translateX(${-(1 - p) * 0.38 * W}px)`,
                  opacity: op,
                  fontFamily: condensed,
                  fontWeight: 500,
                  fontSize: valueFs,
                  lineHeight: 1,
                  letterSpacing: "0.005em",
                  textTransform: "uppercase",
                  color: homeInk,
                  whiteSpace: "nowrap",
                  paddingTop: 6 * u
                },
                children: s.home
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  left: awayX,
                  top: y - valueFs / 2,
                  height: valueFs,
                  display: "flex",
                  alignItems: "center",
                  transform: `translateX(${(1 - p) * 0.38 * W}px)`,
                  opacity: op,
                  fontFamily: condensed,
                  fontWeight: 500,
                  fontSize: valueFs,
                  lineHeight: 1,
                  letterSpacing: "0.005em",
                  textTransform: "uppercase",
                  color: awayValInk,
                  whiteSpace: "nowrap",
                  paddingTop: 6 * u
                },
                children: s.away
              }
            ),
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: sx - plateW / 2,
                  top: y - plateH / 2,
                  width: plateW,
                  height: plateH,
                  background: c.plate,
                  clipPath: `inset(0 ${50 * (1 - plate)}% 0 ${50 * (1 - plate)}%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10 * u,
                  fontFamily: condensed,
                  fontWeight: 500,
                  fontSize: labelFs,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: c.plateInk
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        width: 4 * u,
                        height: 16 * u,
                        background: accent
                      }
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { style: { paddingTop: 2 * u }, children: s.label })
                ]
              }
            )
          ] }, `${i}-${s.label}`);
        }),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: seamX(vsY) - 200 * u,
              width: 400 * u,
              top: vsY - 120 * u,
              height: 240 * u,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${vsScale})`,
              opacity: vsOpacity,
              fontFamily: condensedItalic,
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: 250 * u,
              lineHeight: 1,
              letterSpacing: "-0.01em",
              color: theme === "dark" ? "#FFFFFF" : c.ink,
              paddingTop: 12 * u
            },
            children: "VS"
          }
        )
      ]
    }
  ) });
}
export {
  VersusSplit
};
