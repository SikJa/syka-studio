/*
 * Hatch Shade: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/hatch-shade
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Fraunces -> Instrument Serif) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Fraunces
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Fraunces", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/hatch-shade/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: display } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
loadFont("italic", { weights: ["400"], subsets: ["latin"] });
var GRAIN = ["#ffd8b4", "#e0703b", "#8a2c1d", "#2b1015"];
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var PEN = Easing.bezier(0.45, 0, 0.2, 1);
var CAP = 0.72;
var PASSES = [
  { at: 8, sweep: 30, draw: 11, angle: 45, gap: 8, ink: "fg" },
  { at: 40, sweep: 30, draw: 11, angle: -45, gap: 8, ink: "fg" },
  { at: 74, sweep: 26, draw: 10, angle: 0, gap: 6, ink: "copper" }
];
var OUTLINE_AT = 100;
var OUTLINE_END = 110;
var CAPTION_AT = 112;
var THEMES = {
  dark: {
    bg: "#070505",
    fg: "#F6EEE6",
    muted: "#9A8E86",
    ink: 0.66,
    ghost: 0.05,
    grain: 0.055
  },
  light: {
    bg: "#F5F2EC",
    fg: "#1A1210",
    muted: "#77695F",
    ink: 0.72,
    ghost: 0.045,
    grain: 0.04
  }
};
function hatchLines(box, angleDeg, gap) {
  const a = angleDeg * Math.PI / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const half = Math.hypot(box.w, box.h) / 2;
  const spread = Math.abs(nx) * box.w + Math.abs(ny) * box.h;
  const n = Math.ceil(spread / gap);
  const lines = [];
  for (let i = 0; i <= n; i++) {
    const off = -spread / 2 + i * gap;
    const px = cx + nx * off;
    const py = cy + ny * off;
    lines.push({
      x1: px - dx * half,
      y1: py - dy * half,
      x2: px + dx * half,
      y2: py + dy * half,
      k: n === 0 ? 0 : i / n
    });
  }
  return lines;
}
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
function HatchShade({
  value = "24",
  caption = "new components, drawn for launch week",
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const u = H / 720;
  const stage = THEMES[theme];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const bodyId = `b${uid}`;
  const shadeId = `s${uid}`;
  const rimId = `r${uid}`;
  const copperId = `c${uid}`;
  const isDark = theme === "dark";
  const drift = interpolate(t, [0, 160], [0, 1], CLAMP);
  const chars = Math.max(1, Array.from(value).length);
  const size = Math.min(0.68 * H, 0.8 * W / (chars * 0.6));
  const capH = CAP * size;
  const capSize = 22 * u;
  const gapBelow = 40 * u;
  const blockH = capH + (caption ? gapBelow + capSize * 1.3 : 0);
  const top = (H - blockH) / 2;
  const baseline = top + capH;
  const cx = W / 2;
  const estW = chars * 0.66 * size;
  const box = {
    x: cx - estW / 2 - 20 * u,
    y: top - 20 * u,
    w: estW + 40 * u,
    h: capH + 40 * u
  };
  const shift = 0.034 * size;
  const hair = Math.max(1.5, 1.7 * u);
  const textProps = {
    x: cx,
    y: baseline,
    textAnchor: "middle",
    fontFamily: display,
    fontWeight: 500,
    fontSize: size,
    letterSpacing: `${-0.02 * size}px`
  };
  const outline = interpolate(t, [OUTLINE_AT, OUTLINE_END], [0, 1], CLAMP);
  const capIn = EASE_OUT(
    interpolate(t, [CAPTION_AT, CAPTION_AT + 16], [0, 1], CLAMP)
  );
  const ghost = interpolate(
    t,
    [0, 10, OUTLINE_AT, OUTLINE_END],
    [0, 1, 1, 0],
    CLAMP
  );
  const passes = PASSES.map((pass, pi) => {
    const lines = hatchLines(box, pass.angle, pass.gap * u);
    const color = pass.ink === "copper" ? `url(#${copperId})` : stage.fg;
    const opacity = pass.ink === "copper" ? 1 : stage.ink;
    const els = lines.map((l, i) => {
      const order = pi === 1 ? l.k : l.k;
      const start = pass.at + order * pass.sweep;
      const p = PEN(interpolate(t, [start, start + pass.draw], [0, 1], CLAMP));
      if (p <= 0) return null;
      const taper = pi === 1 ? interpolate(l.k, [0.18, 0.8], [0, 1], CLAMP) : 1;
      if (taper * hair * 1.35 < 0.45) return null;
      return /* @__PURE__ */ jsx(
        "line",
        {
          strokeWidth: pi === 1 ? taper * hair * 1.35 : void 0,
          x1: l.x1,
          y1: l.y1,
          x2: l.x2,
          y2: l.y2,
          pathLength: 1,
          strokeDasharray: p >= 1 ? void 0 : "1 1",
          strokeDashoffset: p >= 1 ? void 0 : 1 - p
        },
        i
      );
    });
    return /* @__PURE__ */ jsx(
      "g",
      {
        mask: `url(#${pi === 2 ? shadeId : bodyId})`,
        stroke: color,
        strokeWidth: hair,
        strokeLinecap: "butt",
        opacity,
        children: els
      },
      pi
    );
  });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: stage.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: isDark ? [
            `radial-gradient(60% 45% at ${18 + drift * 4}% ${20 + drift * 3}%, ${GRAIN[2]}47 0%, transparent 62%)`,
            `linear-gradient(150deg, ${GRAIN[3]}e6 0%, ${GRAIN[3]}66 38%, transparent 70%)`,
            `radial-gradient(50% 40% at 88% 96%, ${GRAIN[2]}2e 0%, transparent 70%)`
          ].join(", ") : [
            `radial-gradient(60% 45% at ${18 + drift * 4}% ${20 + drift * 3}%, ${GRAIN[0]}8c 0%, transparent 60%)`,
            `linear-gradient(150deg, ${GRAIN[0]}66 0%, transparent 60%)`
          ].join(", ")
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width: W,
        height: H,
        viewBox: `0 0 ${W} ${H}`,
        style: { position: "absolute", inset: 0 },
        "aria-hidden": true,
        children: [
          /* @__PURE__ */ jsxs("defs", { children: [
            /* @__PURE__ */ jsxs(
              "linearGradient",
              {
                id: copperId,
                gradientUnits: "userSpaceOnUse",
                x1: box.x,
                y1: box.y,
                x2: box.x + box.w,
                y2: box.y + box.h,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: 0, stopColor: isDark ? GRAIN[0] : GRAIN[1] }),
                  /* @__PURE__ */ jsx("stop", { offset: 0.45, stopColor: isDark ? GRAIN[1] : GRAIN[2] }),
                  /* @__PURE__ */ jsx("stop", { offset: 1, stopColor: isDark ? GRAIN[2] : GRAIN[3] })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "mask",
              {
                id: bodyId,
                maskUnits: "userSpaceOnUse",
                x: 0,
                y: 0,
                width: W,
                height: H,
                children: /* @__PURE__ */ jsx("text", { ...textProps, fill: "#fff", children: value })
              }
            ),
            /* @__PURE__ */ jsxs(
              "mask",
              {
                id: shadeId,
                maskUnits: "userSpaceOnUse",
                x: 0,
                y: 0,
                width: W,
                height: H,
                children: [
                  /* @__PURE__ */ jsx("text", { ...textProps, fill: "#fff", children: value }),
                  /* @__PURE__ */ jsx(
                    "text",
                    {
                      ...textProps,
                      x: cx - shift,
                      y: baseline - shift,
                      fill: "#000",
                      children: value
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "filter",
              {
                id: rimId,
                x: 0,
                y: 0,
                width: W,
                height: H,
                filterUnits: "userSpaceOnUse",
                children: [
                  /* @__PURE__ */ jsx(
                    "feMorphology",
                    {
                      in: "SourceAlpha",
                      operator: "erode",
                      radius: hair * 0.9,
                      result: "inner"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "feComposite",
                    {
                      in: "SourceAlpha",
                      in2: "inner",
                      operator: "out",
                      result: "rim"
                    }
                  ),
                  /* @__PURE__ */ jsx("feFlood", { floodColor: stage.fg }),
                  /* @__PURE__ */ jsx("feComposite", { in2: "rim", operator: "in" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsx("text", { ...textProps, fill: accent, opacity: ghost * stage.ghost, children: value }),
          passes,
          /* @__PURE__ */ jsx(
            "text",
            {
              ...textProps,
              fill: "#000",
              filter: `url(#${rimId})`,
              opacity: outline,
              children: value
            }
          )
        ]
      }
    ),
    caption ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: baseline + gapBelow + (1 - capIn) * 10 * u,
          textAlign: "center",
          fontFamily: display,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: capSize * 1.2,
          letterSpacing: "-0.005em",
          lineHeight: 1.3,
          color: stage.muted,
          opacity: capIn
        },
        children: caption
      }
    ) : null,
    /* @__PURE__ */ jsx(Grain, { opacity: stage.grain })
  ] });
}
export {
  HatchShade
};
