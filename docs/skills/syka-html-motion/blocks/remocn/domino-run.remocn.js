/*
 * Domino Run: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/domino-run
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:BricolageGrotesque
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("BricolageGrotesque", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/domino-run/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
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
    small: "#47464D",
    large: "#BDBBB6",
    axis: "rgba(255,255,255,0.2)",
    // gradients.sh "halo": #fff4ec → #ffb36b → #e2457a → #3d4dff
    hero: ["#FFF4EC", "#FFB36B", "#E2457A"],
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    small: "#CFCDC7",
    large: "#55534F",
    axis: "rgba(18,18,20,0.22)",
    // gradients.sh "halo", warm end deepened to read on off-white
    hero: ["#F07A3A", "#E2457A", "#5A3FD8"],
    grain: 0.045
  }
};
var RATIO = 1.18;
var THICK = 0.13;
var GAP = 0.44;
var T0 = 14;
var TAU0 = 3.6;
var PUSH = 2.2;
var CHAIN = 1.7;
var DEG = 180 / Math.PI;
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
function layout(n) {
  const ds = [];
  let x = 0;
  let start = T0;
  for (let i = 0; i < n; i++) {
    const h = RATIO ** i;
    const w = THICK * h;
    const gap = GAP * h;
    const last = i === n - 1;
    const contact = last ? Math.PI / 2 : Math.asin(gap / h);
    const tau = TAU0 * Math.sqrt(h) * (last ? 2.1 : 1);
    ds.push({ h, w, px: x + w, gap, start, tau, contact });
    x += w + gap;
    start += tau;
  }
  const lastD = ds[n - 1];
  const extent = lastD.px + lastD.h;
  return { ds, extent };
}
function freeAngle(d, t, first, last) {
  const k = (t - d.start) / d.tau;
  if (k <= 0) return 0;
  const a = d.contact * k ** (first ? PUSH : last ? 2 : CHAIN);
  return Math.min(Math.PI / 2, a);
}
function poseAt(ds, t) {
  const n = ds.length;
  const last = ds[n - 1];
  const angles = new Array(n).fill(0);
  angles[n - 1] = freeAngle(last, t, n === 1, true);
  const impact = last.start + last.tau;
  if (t > impact) {
    const tb = t - impact;
    angles[n - 1] = Math.PI / 2 - 3.2 / DEG * Math.abs(Math.sin(Math.PI * tb / 7)) * Math.exp(-tb / 6);
  }
  for (let i = n - 2; i >= 0; i--) {
    const free = freeAngle(ds[i], t, i === 0, false);
    angles[i] = Math.min(free, restAngle(ds[i], ds[i + 1], angles[i + 1]));
  }
  return angles;
}
function topOver(ds, angles, from, to) {
  let top = 0;
  ds.forEach((d, i) => {
    const a = angles[i];
    const pts = [
      [0, 0],
      [-d.w, 0],
      [-d.w, d.h],
      [0, d.h]
    ].map(([x, y]) => [
      d.px + x * Math.cos(a) + y * Math.sin(a),
      -x * Math.sin(a) + y * Math.cos(a)
    ]);
    const xs = pts.map((q) => q[0]);
    if (Math.max(...xs) < from || Math.min(...xs) > to) return;
    for (const q of pts) top = Math.max(top, q[1]);
  });
  return top;
}
function restAngle(d, next, psi) {
  const s = d.gap + next.w;
  let best = Math.PI / 2;
  const arg = (s * Math.cos(psi) - next.w) / d.h;
  if (arg >= -1 && arg <= 1) {
    const phiA = psi + Math.asin(arg);
    const tipX = -s + d.h * Math.sin(phiA);
    const tipY = d.h * Math.cos(phiA);
    const cx = -next.w * Math.cos(psi);
    const cy = next.w * Math.sin(psi);
    const along = (tipX - cx) * Math.sin(psi) + (tipY - cy) * Math.cos(psi);
    if (along >= 0 && along <= next.h) best = Math.min(best, phiA);
  }
  const bx = s - next.w * Math.cos(psi);
  const by = next.w * Math.sin(psi);
  if (Math.hypot(bx, by) <= d.h && by > 0) {
    best = Math.min(best, Math.atan2(bx, by));
  }
  return best;
}
function DominoRun({
  count = 13,
  value = "10×",
  caption = "Every push tips a bigger one.",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = Math.min(width / 1280, height / 720);
  const p = THEMES[theme];
  const n = Math.max(5, Math.min(24, Math.round(count)));
  const { ds, extent } = layout(n);
  const last = ds[n - 1];
  const groundY = height * 0.66;
  const avail = width * 0.84;
  const maxTall = groundY - height * 0.16;
  const S = Math.min(avail / extent, maxTall / last.h);
  const x0 = (width - extent * S) / 2;
  const angles = poseAt(ds, t);
  const impact = last.start + last.tau;
  const rest = poseAt(ds, impact + 400);
  const enter = interpolate(t, [0, 16], [0, 1], { ...CLAMP, easing: EASE_IO });
  const sw = Math.max(1, u);
  const haloId = `halo${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const drift = interpolate(t, [0, 165], [0, 1], CLAMP);
  const heroGradient = `linear-gradient(${172 - 8 * drift}deg, ${p.hero[0]} ${4 + 6 * drift}%, ${p.hero[1]} ${46 + 4 * drift}%, ${p.hero[2]} 96%)`;
  const chars = Math.max(1, value.length);
  const valueSize = Math.max(
    96 * u,
    Math.min(200 * u, width * 0.36 / (chars * 0.56))
  );
  const valueW = chars * 0.56 * valueSize;
  const valueRight = x0 + (last.px + last.h) * S;
  const clearTop = topOver(ds, rest, (valueRight - valueW - x0) / S, extent);
  const valueBottom = groundY - clearTop * S - 34 * u;
  const reveal = interpolate(t, [impact + 2, impact + 22], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const capIn = interpolate(t, [impact + 12, impact + 30], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(AbsoluteFill, { children: [
      /* @__PURE__ */ jsxs(
        "svg",
        {
          width,
          height,
          style: { position: "absolute", inset: 0, overflow: "visible" },
          "aria-hidden": true,
          children: [
            /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: haloId, x1: "0", y1: "1", x2: "0", y2: "0", children: [
              /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: accent }),
              /* @__PURE__ */ jsx("stop", { offset: "0.55", stopColor: "#E2457A" }),
              /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#FFB36B" })
            ] }) }),
            /* @__PURE__ */ jsx(
              "line",
              {
                x1: width / 2 - width * 0.43 * enter,
                x2: width / 2 + width * 0.43 * enter,
                y1: groundY + sw / 2,
                y2: groundY + sw / 2,
                stroke: p.axis,
                strokeWidth: sw
              }
            ),
            ds.map((d, i) => {
              const isLast = i === n - 1;
              const appear = interpolate(t, [2 + i * 1.2, 14 + i * 1.2], [0, 1], {
                ...CLAMP,
                easing: EASE_OUT
              });
              const fill = isLast ? `url(#${haloId})` : interpolateColors(
                i / Math.max(1, n - 2),
                [0, 1],
                [p.small, p.large]
              );
              return /* @__PURE__ */ jsx(
                "g",
                {
                  opacity: appear,
                  transform: `translate(${x0 + d.px * S} ${groundY + (1 - appear) * 10 * u}) rotate(${angles[i] * DEG})`,
                  children: /* @__PURE__ */ jsx(
                    "rect",
                    {
                      x: -d.w * S,
                      y: -d.h * S,
                      width: d.w * S,
                      height: d.h * S,
                      rx: Math.min(3 * u, d.w * S * 0.3),
                      fill
                    }
                  )
                },
                `d${d.h.toFixed(4)}`
              );
            })
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            right: width - valueRight - valueSize * 0.03,
            bottom: height - valueBottom,
            fontFamily: display,
            fontWeight: 500,
            fontSize: valueSize,
            lineHeight: 0.74,
            letterSpacing: "-0.035em",
            backgroundImage: heroGradient,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            paddingTop: valueSize * 0.08,
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
            opacity: reveal,
            filter: reveal < 0.99 ? `blur(${(1 - reveal) * 10 * u}px)` : void 0,
            transform: `translateY(${(1 - reveal) * 22 * u}px)`
          },
          children: value
        }
      ),
      caption ? /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            right: width - valueRight,
            top: groundY + 24 * u,
            display: "flex",
            alignItems: "center",
            gap: 10 * u,
            fontFamily: display,
            fontWeight: 400,
            fontSize: 24 * u,
            letterSpacing: "-0.01em",
            color: p.muted,
            whiteSpace: "nowrap",
            opacity: capIn,
            transform: `translateY(${(1 - capIn) * 8 * u}px)`
          },
          children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  width: 10 * u,
                  height: 10 * u,
                  borderRadius: "50%",
                  background: accent
                }
              }
            ),
            caption
          ]
        }
      ) : null
    ] }),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  DominoRun
};
