/*
 * Speed Trap: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/speed-trap
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, Sora) y el cuadro lo da el playhead.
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

// fuente:Sora
import { cargarFuente as cargarFuente3 } from "./isla/fuentes";
var loadFont3 = (estilo, opciones) => cargarFuente3("Sora", estilo, opciones);
var fontFamily3 = loadFont3().fontFamily;

// ../references/remocn/registry/remocn/speed-trap/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sora } = loadFont3("normal", {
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
var COUNT_AT = 3;
var LOCK_AT = 42;
var SLAM = Easing.bezier(0.22, 1, 0.36, 1);
var RUN = Easing.bezier(0.3, 0.55, 0.25, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var FLUTED = ["#1D2A8F", "#2F7BFF", "#FF7A3D", "#FFE2C4"];
var FILL = `linear-gradient(90deg, ${FLUTED[0]} 0%, ${FLUTED[1]} 42%, ${FLUTED[2]} 84%, ${FLUTED[3]} 100%)`;
var THEMES = {
  dark: {
    stage: "#0A0A0B",
    ink: "#F3F2EF",
    dim: "#86858C",
    track: "#1A1A1E",
    mark: "#F3F2EF"
  },
  light: {
    stage: "#F5F4F0",
    ink: "#121214",
    dim: "#7E7D77",
    track: "#E2E0D9",
    mark: "#121214"
  }
};
function ramp(t, from, len) {
  return interpolate(t, [from, from + len], [0, 1], CLAMP);
}
function kick(d, len) {
  if (d < 0 || d > len + 1) return 0;
  if (d < 1) return d;
  const k = 1 - (d - 1) / len;
  return k * k;
}
function SpeedTrap({
  value = 348,
  previous = 300,
  max = 360,
  unit = "km/h",
  banner = "Top speed",
  previousLabel = "2025",
  comparison = "vs last year",
  label = "Speed trap · Sector 3",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed + 3;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const u = Math.min(W / 1280, H / 720);
  const run = RUN(ramp(t, COUNT_AT, LOCK_AT - COUNT_AT));
  const locked = t >= LOCK_AT;
  const now = locked ? value : Math.floor(value * run);
  const digits = String(Math.max(0, Math.round(value))).length;
  const shown = String(now).padStart(digits, " ");
  const lockKick = kick(t - LOCK_AT, 9);
  const barFlash = locked && t < LOCK_AT + 2 ? 1 : 0;
  const marginX = 76 * u;
  const barX = marginX;
  const barW = W - 2 * marginX;
  const barH = 64 * u;
  const barY = H * 0.69;
  const sectorGap = 6 * u;
  const sectors = 3;
  const sectorW = (barW - (sectors - 1) * sectorGap) / sectors;
  const xAt = (v) => barX + Math.min(v, max) / max * barW;
  const numFs = 290 * u;
  const cellW = 0.64 * numFs;
  const numTop = barY - 64 * u - numFs * 0.98;
  const trackIn = SLAM(ramp(t, 0, 8));
  const labelsIn = ramp(t, 3, 8);
  const fillFrac = (locked ? value : value * run) / max;
  const bannerIn = SLAM(ramp(t, LOCK_AT + 2, 6));
  const bannerBlink = t >= LOCK_AT + 11 && t < LOCK_AT + 14 ? 0 : 1;
  const markIn = SLAM(ramp(t, LOCK_AT + 8, 8));
  const deltaIn = SLAM(ramp(t, LOCK_AT + 13, 8));
  const compIn = SLAM(ramp(t, LOCK_AT + 16, 10));
  const push = 1 + 0.035 * Easing.bezier(0.65, 0, 0.35, 1)(ramp(t, 0, LOCK_AT));
  const scale = push * (1 + 0.012 * lockKick);
  const delta = Math.round(value - previous);
  const deltaText = `${delta >= 0 ? "+" : "−"}${Math.abs(delta)} ${unit}`;
  const small = {
    fontFamily: mono,
    fontWeight: 400,
    fontSize: 16 * u,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: c.dim
  };
  const prevX = xAt(previous);
  const valX = xAt(value);
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: c.stage, overflow: "hidden" }, children: /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        transform: `scale(${scale})`,
        transformOrigin: `${W / 2}px ${barY}px`
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              ...small,
              position: "absolute",
              left: marginX,
              top: 64 * u,
              display: "flex",
              alignItems: "center",
              gap: 12 * u,
              opacity: labelsIn
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    width: 8 * u,
                    height: 8 * u,
                    background: accent,
                    opacity: locked ? 1 : Math.floor(t / 6) % 2 === 0 ? 1 : 0.3
                  }
                }
              ),
              label
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              right: marginX,
              top: 58 * u,
              opacity: labelsIn
            },
            children: /* @__PURE__ */ jsx(RemocnLogo, { fontSize: 28 * u, color: c.ink })
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: marginX - 0.04 * numFs,
              top: numTop,
              display: "flex",
              alignItems: "baseline",
              fontFamily: sora,
              fontWeight: 500,
              color: c.ink,
              transform: `scale(${1 + 0.05 * lockKick})`,
              transformOrigin: "0% 100%"
            },
            children: [
              shown.split("").map((ch, i) => /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    width: cellW,
                    textAlign: "center",
                    fontSize: numFs,
                    lineHeight: 1,
                    letterSpacing: "-0.04em"
                  },
                  children: ch === " " ? "" : ch
                },
                i
              )),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    marginLeft: 14 * u,
                    fontSize: 64 * u,
                    fontWeight: 400,
                    letterSpacing: "-0.02em",
                    color: c.dim
                  },
                  children: unit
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
              left: marginX + digits * cellW + 190 * u,
              top: numTop + numFs * 0.22,
              height: 72 * u,
              clipPath: `inset(0 ${(1 - bannerIn) * 100}% 0 0)`,
              opacity: bannerBlink,
              background: t < LOCK_AT + 4 ? "#FFFFFF" : `linear-gradient(100deg, ${FLUTED[2]} 0%, #FF9A5E 100%)`,
              display: "flex",
              alignItems: "center",
              paddingLeft: 22 * u,
              paddingRight: 26 * u,
              fontFamily: sora,
              fontWeight: 500,
              fontSize: 38 * u,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              color: "#0A0A0B",
              whiteSpace: "nowrap"
            },
            children: banner
          }
        ),
        Array.from({ length: sectors }, (_, i) => {
          const lit = fillFrac * barW >= i * (sectorW + sectorGap);
          return /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                ...small,
                position: "absolute",
                left: barX + i * (sectorW + sectorGap),
                top: barY - 30 * u,
                color: lit ? c.ink : c.dim,
                opacity: labelsIn
              },
              children: [
                "S",
                i + 1
              ]
            },
            `s${i + 1}`
          );
        }),
        Array.from({ length: sectors }, (_, i) => {
          const x0 = i * (sectorW + sectorGap);
          const fillPx = Math.max(0, Math.min(sectorW, fillFrac * barW - x0));
          const vis = Math.max(0, Math.min(sectorW, trackIn * barW - x0));
          return /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: barX + x0,
                top: barY,
                width: vis,
                height: barH,
                background: c.track,
                overflow: "hidden"
              },
              children: /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: fillPx,
                    height: barH,
                    overflow: "hidden"
                  },
                  children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: -x0,
                        top: 0,
                        width: barW,
                        height: barH,
                        background: barFlash ? "#FFFFFF" : FILL
                      }
                    }
                  )
                }
              )
            },
            `b${i + 1}`
          );
        }),
        !locked && run > 0 ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: barX + fillFrac * barW - 3 * u,
              top: barY - 8 * u,
              width: 3 * u,
              height: barH + 16 * u,
              background: c.mark
            }
          }
        ) : null,
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: prevX,
              top: barY,
              width: (valX - prevX) * deltaIn,
              height: barH,
              boxShadow: `inset 0 0 0 ${3 * u}px ${c.mark}`
            }
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: prevX - 1.5 * u,
              top: barY - 46 * u,
              width: 3 * u,
              height: barH + 46 * u,
              background: c.mark,
              transformOrigin: "50% 100%",
              transform: `scaleY(${markIn})`
            }
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              ...small,
              position: "absolute",
              right: W - prevX + 12 * u,
              top: barY - 48 * u,
              color: c.ink,
              opacity: markIn,
              transform: `translateY(${(1 - markIn) * 10 * u}px)`,
              whiteSpace: "nowrap"
            },
            children: [
              previousLabel,
              " · ",
              previous
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              right: W - valX,
              top: barY + barH,
              height: 90 * u,
              overflow: "hidden"
            },
            children: /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "baseline",
                  gap: 14 * u,
                  paddingTop: 18 * u,
                  transform: `translateY(${-(1 - compIn) * 90 * u}px)`,
                  whiteSpace: "nowrap"
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        fontFamily: sora,
                        fontWeight: 500,
                        fontSize: 52 * u,
                        letterSpacing: "-0.02em",
                        color: c.ink
                      },
                      children: deltaText
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        fontFamily: sora,
                        fontWeight: 400,
                        fontSize: 30 * u,
                        color: c.dim
                      },
                      children: comparison
                    }
                  )
                ]
              }
            )
          }
        )
      ]
    }
  ) });
}
export {
  SpeedTrap
};
