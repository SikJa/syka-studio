/*
 * Level Up: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/level-up
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (ChakraPetch -> Inter, Manrope) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:ChakraPetch
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("ChakraPetch", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:Manrope
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("Manrope", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/level-up/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: hud } = loadFont("normal", {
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
var BAR_AT = 0;
var CHIP_FLY = 12;
var ARRIVALS = [18, 25, 31, 37, 42];
var FILL_LEN = 6;
var MAX_AT = 48;
var COLLAPSE_AT = 51;
var COLLAPSE_LEN = 7;
var BURST_AT = 58;
var DUCK_AT = 68;
var DUCK_LEN = 8;
var ROLL_AT = 82;
var ROLL_LEN = 8;
var STAT_AT = 94;
var STAT_LEN = 12;
var SEGMENTS = 10;
var OUT = Easing.bezier(0.22, 1, 0.36, 1);
var SLAM = Easing.bezier(0.12, 0.9, 0.25, 1);
var INOUT = Easing.bezier(0.65, 0, 0.25, 1);
var IN = Easing.bezier(0.5, 0, 0.9, 0.6);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var BEAM = ["#F4F7FF", "#8FB4FF", "#3D5BFF", "#1A1660"];
var THEMES = {
  dark: {
    stage: "#050609",
    ink: "#F3F2EF",
    dim: "#8A8A93",
    track: "#16171E",
    chip: "#0E1020",
    chipEdge: BEAM[1],
    rayAlpha: 1,
    rays: [BEAM[0], BEAM[1], BEAM[2], BEAM[3]],
    fill: `linear-gradient(90deg, ${BEAM[3]} 0%, ${BEAM[2]} 38%, ${BEAM[1]} 78%, ${BEAM[0]} 100%)`,
    number: `linear-gradient(180deg, ${BEAM[0]} 8%, ${BEAM[1]} 52%, ${BEAM[2]} 96%)`
  },
  light: {
    stage: "#F5F4F0",
    ink: "#121214",
    dim: "#7E7D77",
    track: "#E3E1DA",
    chip: "#FFFFFF",
    chipEdge: BEAM[2],
    rayAlpha: 0.7,
    rays: [BEAM[2], BEAM[2], BEAM[1], BEAM[1]],
    fill: `linear-gradient(90deg, ${BEAM[3]} 0%, ${BEAM[2]} 45%, ${BEAM[1]} 100%)`,
    number: `linear-gradient(180deg, ${BEAM[2]} 8%, #2A2FB8 55%, ${BEAM[3]} 96%)`
  }
};
function ramp(t, from, len) {
  return interpolate(t, [from, from + len], [0, 1], CLAMP);
}
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function fmt(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function kick(d) {
  if (d < 0) return 0;
  if (d < 2) return d / 2;
  const k = Math.max(0, 1 - (d - 2) / 8);
  return k * k;
}
var LAUNCH = [
  { x: -0.36, y: -0.36 },
  { x: 0.3, y: -0.4 },
  { x: -0.22, y: 0.36 },
  { x: 0.06, y: -0.42 },
  { x: 0.34, y: 0.34 }
];
function LevelUp({
  level = 41,
  startXp = 2800,
  maxXp = 4e3,
  chips = [120, 240, 180, 300, 360],
  title = "LEVEL UP",
  stat = { label: "Render speed", value: 40, suffix: "%" },
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const u = Math.min(W / 1280, H / 720);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const cx = W / 2;
  const cy = 0.53 * H;
  const arrivals = chips.map(
    (_, i) => ARRIVALS[i] ?? ARRIVALS[ARRIVALS.length - 1] + (i - 4) * 5
  );
  let xp = startXp;
  chips.forEach((v, i) => {
    xp += v * OUT(ramp(t, arrivals[i], FILL_LEN));
  });
  const fill = Math.min(1, xp / maxXp);
  const lastHit = arrivals.reduce((acc, a) => t >= a ? a : acc, -99);
  const hitKick = kick(t - lastHit);
  const barW = 0.66 * W;
  const barH = 34 * u;
  const gap = 7 * u;
  const segW = (barW - gap * (SEGMENTS - 1)) / SEGMENTS;
  const collapse = INOUT(ramp(t, COLLAPSE_AT, COLLAPSE_LEN));
  const maxFlash = t >= MAX_AT ? Math.max(0, 1 - (t - MAX_AT) / 6) : 0;
  const barGone = t >= COLLAPSE_AT + COLLAPSE_LEN;
  const labelsIn = OUT(ramp(t, BAR_AT + 3, 9));
  const labelsOut = ramp(t, COLLAPSE_AT, 4);
  const burst = OUT(ramp(t, BURST_AT, 16));
  const burstOp = ramp(t, BURST_AT, 3);
  const rollHit = ROLL_AT + ROLL_LEN;
  const rayPulse = kick(t - rollHit + 1);
  const spin = Math.max(0, t - BURST_AT) * 0.22;
  const ring = ramp(t, BURST_AT, 16);
  const titleFs = 140 * u;
  const titleIn = SLAM(ramp(t, BURST_AT, 7));
  const duck = INOUT(ramp(t, DUCK_AT, DUCK_LEN));
  const titleScale = interpolate(titleIn, [0, 1], [1.7, 1]) * interpolate(duck, [0, 1], [1, 0.36]);
  const titleY = interpolate(duck, [0, 1], [cy, 0.2 * H]);
  const numFs = 360 * u;
  const numIn = OUT(ramp(t, DUCK_AT + 5, 10));
  const roll = SLAM(ramp(t, ROLL_AT, ROLL_LEN));
  const from = String(level);
  const to = String(level + 1);
  const len = Math.max(from.length, to.length);
  const fromP = from.padStart(len, " ");
  const toP = to.padStart(len, " ");
  const numKick = 1 + 0.045 * kick(t - rollHit);
  const statP = OUT(ramp(t, STAT_AT, 10));
  const statN = stat.value * OUT(ramp(t, STAT_AT + 2, STAT_LEN));
  const logoP = OUT(ramp(t, STAT_AT + 6, 10));
  const RAYS = 24;
  const r0 = interpolate(burst, [0, 1], [0.05, 0.3]) * H;
  const reach = interpolate(burst, [0, 1], [0.3, 1]) * (1 + 0.06 * rayPulse);
  const rays = Array.from({ length: RAYS }, (_, i) => {
    const a = (i / RAYS * 360 + spin) * (Math.PI / 180);
    const half = (i % 2 === 0 ? 2.2 : 0.9) * (Math.PI / 180);
    const R = (0.42 + 0.38 * hash(i)) * W * reach;
    const ri = r0;
    const p = (ang, r) => `${cx + Math.cos(ang) * r},${cy + Math.sin(ang) * r}`;
    return `M${p(a - half * 0.4, ri)} L${p(a - half, R)} L${p(a + half, R)} L${p(a + half * 0.4, ri)} Z`;
  });
  const chipFs = 30 * u;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: c.stage, overflow: "hidden" }, children: [
    t >= BURST_AT ? /* @__PURE__ */ jsxs(
      "svg",
      {
        width: W,
        height: H,
        style: {
          position: "absolute",
          inset: 0,
          opacity: burstOp * c.rayAlpha * (0.5 + 0.5 * (1 - ramp(t, BURST_AT + 8, 14)) + 0.3 * rayPulse)
        },
        "aria-hidden": true,
        children: [
          /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
            "radialGradient",
            {
              id: `${id}-ray`,
              cx,
              cy,
              r: 0.8 * W,
              gradientUnits: "userSpaceOnUse",
              children: [
                /* @__PURE__ */ jsx("stop", { offset: "0.12", stopColor: c.rays[0], stopOpacity: 0.95 }),
                /* @__PURE__ */ jsx("stop", { offset: "0.3", stopColor: c.rays[1], stopOpacity: 0.75 }),
                /* @__PURE__ */ jsx("stop", { offset: "0.6", stopColor: c.rays[2], stopOpacity: 0.45 }),
                /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: c.rays[3], stopOpacity: 0 })
              ]
            }
          ) }),
          rays.map((d, i) => /* @__PURE__ */ jsx("path", { d, fill: `url(#${id}-ray)` }, i)),
          ring < 1 ? /* @__PURE__ */ jsx(
            "circle",
            {
              cx,
              cy,
              r: interpolate(OUT(ring), [0, 1], [0.04 * W, 0.5 * W]),
              fill: "none",
              stroke: BEAM[1],
              strokeWidth: interpolate(ring, [0, 1], [5 * u, 0.5 * u]),
              opacity: 1 - ring
            }
          ) : null
        ]
      }
    ) : null,
    t >= BURST_AT ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          opacity: ramp(t, BURST_AT + 4, 10),
          background: [
            `radial-gradient(30% 34% at 50% ${cy / H * 100}%, ${c.stage} 45%, transparent 100%)`,
            `linear-gradient(0deg, ${c.stage} 0%, ${c.stage} 12%, transparent 34%)`
          ].join(", ")
        }
      }
    ) : null,
    !barGone ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: cx - barW / 2,
          top: cy - barH / 2,
          width: barW,
          height: barH,
          transform: `scaleX(${1 - collapse}) scaleY(${1 - 0.6 * collapse})`,
          transformOrigin: "50% 50%"
        },
        children: Array.from({ length: SEGMENTS }, (_, i) => {
          const x = i * (segW + gap);
          const appear = OUT(ramp(t, BAR_AT + i * 0.8, 6));
          const f = Math.max(0, Math.min(1, fill * SEGMENTS - i));
          const justFilled = f > 0 && fill * SEGMENTS - i < 1.6 && hitKick > 0 ? hitKick : 0;
          return /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                left: x,
                top: 0,
                width: segW,
                height: barH,
                background: c.track,
                transform: `skewX(-20deg) scaleY(${0.3 + 0.7 * appear})`,
                opacity: appear,
                overflow: "hidden"
              },
              children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${f * 100}%`,
                      backgroundImage: c.fill,
                      backgroundSize: `${barW}px ${barH}px`,
                      backgroundPosition: `${-x}px 0`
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
                      bottom: 0,
                      width: `${f * 100}%`,
                      background: BEAM[0],
                      opacity: Math.max(0.85 * justFilled, maxFlash)
                    }
                  }
                )
              ]
            },
            i
          );
        })
      }
    ) : null,
    labelsOut < 1 ? /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: cx - barW / 2,
          width: barW,
          top: cy - barH / 2 - 128 * u,
          height: 110 * u,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          opacity: labelsIn * (1 - labelsOut),
          transform: `translateY(${(1 - labelsIn) * 16 * u}px)`,
          fontFamily: hud,
          fontWeight: 500,
          color: c.ink
        },
        children: [
          /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "baseline", gap: 14 * u }, children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  fontSize: 30 * u,
                  letterSpacing: "0.14em",
                  color: c.dim
                },
                children: "LV"
              }
            ),
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  fontSize: 112 * u,
                  lineHeight: 0.8,
                  letterSpacing: "-0.02em"
                },
                children: level
              }
            )
          ] }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                fontSize: 32 * u,
                letterSpacing: "0.04em",
                fontVariantNumeric: "tabular-nums",
                marginBottom: 2 * u
              },
              children: [
                fmt(xp),
                /* @__PURE__ */ jsxs("span", { style: { color: c.dim }, children: [
                  " / ",
                  fmt(maxXp),
                  " XP"
                ] })
              ]
            }
          )
        ]
      }
    ) : null,
    labelsOut < 1 ? /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: cx - barW / 2,
          width: barW,
          top: cy + barH / 2 + 18 * u,
          display: "flex",
          justifyContent: "space-between",
          opacity: labelsIn * (1 - labelsOut),
          fontFamily: hud,
          fontWeight: 400,
          fontSize: 20 * u,
          letterSpacing: "0.16em",
          color: c.dim
        },
        children: [
          /* @__PURE__ */ jsx("span", { children: "EXPERIENCE" }),
          /* @__PURE__ */ jsx("span", { style: { color: fill >= 1 ? c.ink : c.dim }, children: fill >= 1 ? "MAX" : `NEXT  LV ${level + 1}` })
        ]
      }
    ) : null,
    chips.map((v, i) => {
      const at = arrivals[i];
      const launch = at - CHIP_FLY;
      if (t < launch || t >= at + 1) return null;
      const p = ramp(t, launch, CHIP_FLY);
      const e = IN(p);
      const L = LAUNCH[i % LAUNCH.length];
      const sx = cx + L.x * W;
      const sy = cy + L.y * H;
      const headX = cx - barW / 2 + barW * Math.min(1, (xp + 0) / maxXp);
      const tx = headX;
      const ty = cy;
      const mx = (sx + tx) / 2 + (L.y < 0 ? -1 : 1) * 0.06 * W;
      const my = (sy + ty) / 2 + (L.y < 0 ? -0.12 : 0.12) * H;
      const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * tx;
      const y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * my + e * e * ty;
      const appear = OUT(ramp(t, launch, 4));
      const k = interpolate(e, [0, 1], [1, 0.5]) * (0.85 + 0.15 * appear);
      const op = appear * (1 - ramp(t, at - 2, 3));
      return /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            left: x,
            top: y,
            transform: `translate(-50%, -50%) scale(${k})`,
            opacity: op,
            padding: `${9 * u}px ${18 * u}px ${8 * u}px`,
            borderRadius: 999,
            background: c.chip,
            border: `${1.5 * u}px solid ${c.chipEdge}`,
            fontFamily: hud,
            fontWeight: 500,
            fontSize: chipFs,
            lineHeight: 1,
            letterSpacing: "0.02em",
            color: c.ink,
            whiteSpace: "nowrap"
          },
          children: [
            "+",
            v,
            " ",
            /* @__PURE__ */ jsx("span", { style: { color: c.chipEdge }, children: "XP" })
          ]
        },
        `${i}-${v}`
      );
    }),
    t >= BURST_AT ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: titleY - titleFs * 0.6,
          height: titleFs * 1.2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${titleScale})`,
          opacity: ramp(t, BURST_AT, 2),
          fontFamily: hud,
          fontWeight: 500,
          fontSize: titleFs,
          lineHeight: 1,
          letterSpacing: "0.04em",
          color: theme === "dark" ? "#FFFFFF" : c.ink,
          whiteSpace: "nowrap"
        },
        children: title
      }
    ) : null,
    t >= DUCK_AT + 5 ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: cy - numFs * 0.5,
          height: numFs,
          display: "flex",
          justifyContent: "center",
          opacity: numIn,
          transform: `translateY(${(1 - numIn) * 50 * u}px) scale(${numKick})`,
          fontFamily: hud,
          fontWeight: 500,
          fontSize: numFs,
          lineHeight: 1,
          letterSpacing: "-0.03em"
        },
        children: Array.from({ length: len }, (_, i) => {
          const a = fromP[i];
          const b = toP[i];
          const same = a === b;
          const glyph = (ch) => /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                height: numFs,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundImage: c.number,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent"
              },
              children: ch.trim() === "" ? " " : ch
            }
          );
          return /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: "0.6em",
                height: numFs,
                overflow: "hidden",
                position: "relative"
              },
              children: /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    transform: same ? void 0 : `translateY(${-roll * numFs}px)`
                  },
                  children: [
                    glyph(a),
                    same ? null : glyph(b)
                  ]
                }
              )
            },
            i
          );
        })
      }
    ) : null,
    t >= STAT_AT ? /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: 0.8 * H,
          display: "flex",
          justifyContent: "center",
          alignItems: "baseline",
          gap: 18 * u,
          opacity: statP,
          transform: `translateY(${(1 - statP) * 22 * u}px)`,
          fontFamily: hud,
          fontWeight: 500,
          fontSize: 34 * u,
          lineHeight: 1,
          letterSpacing: "0.02em",
          color: c.ink
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { color: c.dim }, children: stat.label }),
          /* @__PURE__ */ jsxs(
            "span",
            {
              style: {
                display: "flex",
                alignItems: "baseline",
                gap: 8 * u,
                fontVariantNumeric: "tabular-nums"
              },
              children: [
                /* @__PURE__ */ jsx(
                  "svg",
                  {
                    width: 18 * u,
                    height: 15 * u,
                    viewBox: "0 0 18 15",
                    "aria-hidden": true,
                    style: { alignSelf: "center" },
                    children: /* @__PURE__ */ jsx("path", { d: "M9 0 L18 15 L0 15 Z", fill: accent })
                  }
                ),
                "+",
                Math.round(statN),
                stat.suffix ?? ""
              ]
            }
          )
        ]
      }
    ) : null,
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: 0.9 * H,
          display: "flex",
          justifyContent: "center",
          opacity: logoP
        },
        children: /* @__PURE__ */ jsx(RemocnLogo, { fontSize: 26 * u, color: c.ink })
      }
    )
  ] });
}
export {
  LevelUp
};
