/*
 * Uptime Strip: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/uptime-strip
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

// ../references/remocn/registry/remocn/uptime-strip/index.tsx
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
var { fontFamily: sans } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var { fontFamily: serif } = loadFont2("italic", {
  weights: ["400"],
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
    soft: "#6A696F",
    track: "rgba(255,255,255,0.09)",
    bar: "#4A494F",
    flash: "#E9E8E4",
    dim: "#3A393F",
    grain: 0.06,
    // gradients.sh "aurora": bg #03050b, [#a0f0c8, #3fb5a3, #5147b6, #b25c9c]
    aurora: ["#5147b6", "#3fb5a3", "#a0f0c8"]
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    soft: "#9A9893",
    track: "rgba(18,18,20,0.09)",
    bar: "#C4C2BC",
    flash: "#2A2927",
    dim: "#D9D7D1",
    grain: 0.045,
    aurora: ["#5147b6", "#2f9c8c", "#3fb5a3"]
  }
};
var SWEEP_START = 6;
var SWEEP_LEN = 34;
var GROW = 12;
var SETTLE = 54;
var SETTLE_SPREAD = 16;
var LAND = 60;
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
              seed: 17,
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
function RisingText({
  text,
  t,
  start,
  stagger,
  fontSize,
  color,
  family,
  italic = false
}) {
  const side = fontSize * (italic ? 0.12 : 0.06);
  return /* @__PURE__ */ jsx(
    "span",
    {
      style: {
        display: "inline-flex",
        color,
        fontFamily: family,
        fontStyle: italic ? "italic" : "normal"
      },
      children: Array.from(text).map((ch, i) => {
        const k = interpolate(
          t,
          [start + i * stagger, start + i * stagger + 22],
          [0, 1],
          { ...CLAMP, easing: EASE_OUT }
        );
        return /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              display: "inline-block",
              overflow: "hidden",
              paddingBottom: fontSize * 0.08,
              marginBottom: -fontSize * 0.08,
              paddingLeft: side,
              paddingRight: side,
              marginLeft: -side,
              marginRight: -side
            },
            children: /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  display: "inline-block",
                  whiteSpace: "pre",
                  transform: `translateY(${(1 - k) * 0.7 * fontSize}px)`,
                  opacity: interpolate(k, [0, 0.45], [0, 1], CLAMP)
                },
                children: ch
              }
            )
          },
          i
        );
      })
    }
  );
}
function UptimeStrip({
  value = "99.99%",
  days = 90,
  incidents = [27, 63],
  label = "uptime",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = Math.min(width / 1280, height / 720);
  const p = THEMES[theme];
  const n = Math.max(7, Math.min(180, Math.round(days)));
  const down = new Set(incidents.map((i) => Math.round(i)));
  const stripW = width * 0.72;
  const pitch = stripW / n;
  const barW = Math.max(2 * u, pitch * 0.56);
  const barH = 74 * u;
  const left = (width - stripW) / 2 + (pitch - barW) / 2;
  const glide = interpolate(t, [SETTLE - 6, SETTLE + 26], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const stripY = height / 2 + glide * 64 * u;
  const push = interpolate(t, [0, 130], [0.965, 1.005], {
    ...CLAMP,
    easing: EASE_IO
  });
  const stage = interpolate(t, [0, 8], [0.45, 1], CLAMP);
  const gid = `up${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const drift = interpolate(t, [SETTLE, 130], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const frontAt = (i) => SWEEP_START + (n > 1 ? i / (n - 1) * SWEEP_LEN : 0);
  const settleAt = (i) => SETTLE + (n > 1 ? i / (n - 1) * SETTLE_SPREAD : 0);
  const front = interpolate(
    t,
    [SWEEP_START, SWEEP_START + SWEEP_LEN],
    [0, 1],
    CLAMP
  );
  const frontX = left + front * (n - 1) * pitch + barW / 2;
  const scanO = interpolate(t, [SWEEP_START, SWEEP_START + 4], [0, 1], CLAMP) * interpolate(
    t,
    [SWEEP_START + SWEEP_LEN, SWEEP_START + SWEEP_LEN + 10],
    [1, 0],
    CLAMP
  );
  const headSize = 132 * u;
  const headTop = stripY - barH / 2 - 44 * u - headSize * 0.92;
  const valueChars = Array.from(value).length;
  const wordStart = LAND + valueChars * 2 + 4;
  const capA = interpolate(t, [4, 18], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const capB = interpolate(
    t,
    [SWEEP_START + SWEEP_LEN - 4, SWEEP_START + SWEEP_LEN + 10],
    [0, 1],
    { ...CLAMP, easing: EASE_OUT }
  );
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      AbsoluteFill,
      {
        style: {
          transform: `scale(${push})`,
          transformOrigin: "50% 55%",
          opacity: stage
        },
        children: [
          /* @__PURE__ */ jsxs(
            "svg",
            {
              width,
              height,
              style: { position: "absolute", inset: 0 },
              "aria-hidden": true,
              children: [
                /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
                  "linearGradient",
                  {
                    id: gid,
                    gradientUnits: "userSpaceOnUse",
                    x1: left - stripW * 0.06 * drift,
                    y1: stripY + barH,
                    x2: left + stripW * (1.02 - 0.04 * drift),
                    y2: stripY - barH,
                    children: [
                      /* @__PURE__ */ jsx("stop", { offset: 0, stopColor: p.aurora[0] }),
                      /* @__PURE__ */ jsx("stop", { offset: 0.55, stopColor: p.aurora[1] }),
                      /* @__PURE__ */ jsx("stop", { offset: 1, stopColor: p.aurora[2] })
                    ]
                  }
                ) }),
                Array.from({ length: n }, (_, i) => {
                  const x = left + i * pitch;
                  const isDown = down.has(i);
                  const g = interpolate(t, [frontAt(i), frontAt(i) + GROW], [0, 1], {
                    ...CLAMP,
                    easing: EASE_OUT
                  });
                  const flash = interpolate(
                    t,
                    [frontAt(i), frontAt(i) + 2, frontAt(i) + 16],
                    [0, 1, 0],
                    CLAMP
                  );
                  const s = interpolate(t, [settleAt(i), settleAt(i) + 10], [0, 1], {
                    ...CLAMP,
                    easing: EASE_IO
                  });
                  const bump = Math.sin(Math.PI * s) * 0.09;
                  const full = isDown ? barH * 0.4 : barH;
                  const h = (barW + (full - barW) * g) * (1 + bump);
                  const base = isDown ? p.dim : p.bar;
                  const neutral = interpolateColors(
                    flash,
                    [0, 1],
                    [base, isDown ? p.soft : p.flash]
                  );
                  const opacity = isDown ? 1 - 0.35 * s : 1;
                  return /* @__PURE__ */ jsxs("g", { children: [
                    /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x,
                        y: stripY - barH / 2,
                        width: barW,
                        height: barH,
                        rx: barW / 2,
                        fill: p.track,
                        opacity: 1 - g
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x,
                        y: stripY - h / 2,
                        width: barW,
                        height: h,
                        rx: barW / 2,
                        fill: neutral,
                        opacity: g > 0 ? opacity : 0
                      }
                    ),
                    !isDown && s > 0 ? /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x,
                        y: stripY - h / 2,
                        width: barW,
                        height: h,
                        rx: barW / 2,
                        fill: `url(#${gid})`,
                        opacity: s
                      }
                    ) : null
                  ] }, i);
                }),
                /* @__PURE__ */ jsx(
                  "line",
                  {
                    x1: frontX + pitch * 0.9,
                    y1: stripY - barH * 0.78,
                    x2: frontX + pitch * 0.9,
                    y2: stripY + barH * 0.78,
                    stroke: accent,
                    strokeWidth: Math.max(1, 1.5 * u),
                    opacity: scanO * 0.8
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
                left: 0,
                right: 0,
                top: headTop,
                display: "flex",
                justifyContent: "center",
                alignItems: "baseline",
                gap: headSize * 0.2,
                fontWeight: 400,
                fontSize: headSize,
                lineHeight: 0.92,
                letterSpacing: "-0.04em",
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap"
              },
              children: [
                /* @__PURE__ */ jsx(
                  RisingText,
                  {
                    text: value,
                    t,
                    start: LAND,
                    stagger: 2,
                    fontSize: headSize,
                    color: p.fg,
                    family: sans
                  }
                ),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: { fontSize: headSize * 1.12, letterSpacing: "-0.015em" },
                    children: /* @__PURE__ */ jsx(
                      RisingText,
                      {
                        text: label,
                        t,
                        start: wordStart,
                        stagger: 1,
                        fontSize: headSize * 1.12,
                        color: p.muted,
                        family: serif,
                        italic: true
                      }
                    )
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
                left: (width - stripW) / 2 + (pitch - barW) / 2,
                width: stripW - (pitch - barW),
                top: stripY + barH / 2 + 20 * u,
                display: "flex",
                justifyContent: "space-between",
                fontFamily: sans,
                fontWeight: 400,
                fontSize: 17 * u,
                letterSpacing: "0",
                color: p.muted,
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap"
              },
              children: [
                /* @__PURE__ */ jsxs(
                  "span",
                  {
                    style: {
                      opacity: capA,
                      transform: `translateY(${(1 - capA) * 8 * u}px)`
                    },
                    children: [
                      n,
                      " days ago"
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      opacity: capB,
                      transform: `translateY(${(1 - capB) * 8 * u}px)`
                    },
                    children: "Today"
                  }
                )
              ]
            }
          )
        ]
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
  UptimeStrip
};
