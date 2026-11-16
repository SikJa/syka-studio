/*
 * T Minus: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/t-minus
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:IBMPlexMono
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("IBMPlexMono", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/t-minus/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: mono } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var FIRST = 14;
var SLAM = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var HALO = ["#FFF4EC", "#FFB36B", "#E2457A", "#3D4DFF"];
var THEMES = {
  dark: {
    stage: "#050508",
    ink: "#F4F2EE",
    dim: "#76757D",
    faint: "#3A3A42",
    title: "#FFF7F0",
    bloomOp: 1,
    hit: `radial-gradient(130% 110% at 50% 100%, ${HALO[0]} 0%, ${HALO[1]} 30%, ${HALO[2]} 62%, ${HALO[3]} 100%)`,
    grain: 0.07
  },
  light: {
    stage: "#F5F4F0",
    ink: "#121214",
    dim: "#86857F",
    faint: "#C9C7C0",
    title: "#121214",
    bloomOp: 0.8,
    hit: `radial-gradient(130% 110% at 50% 100%, #FFFFFF 0%, ${HALO[0]} 35%, ${HALO[1]} 70%, ${HALO[2]} 100%)`,
    grain: 0.05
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
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function pad(n) {
  return String(n).padStart(2, "0");
}
function clockText(sign, s) {
  const h = Math.floor(s / 3600);
  const m = Math.floor(s % 3600 / 60);
  return `T${sign}${pad(h)}:${pad(m)}:${pad(s % 60)}`;
}
function boot(t, at) {
  const d = Math.floor(t - at);
  if (d < 0) return 0;
  return [1, 0, 1, 0.35, 1][d] ?? 1;
}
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
function RollChar({
  prev,
  next,
  p
}) {
  const rolling = prev !== next && p < 1;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      style: {
        display: "inline-block",
        position: "relative",
        height: "1.2em",
        lineHeight: "1.2em",
        overflow: "hidden",
        verticalAlign: "top"
      },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              display: "block",
              transform: rolling ? `translateY(${(1 - p) * 100}%)` : void 0
            },
            children: next
          }
        ),
        rolling ? /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              transform: `translateY(${-p * 100}%)`
            },
            children: prev
          }
        ) : null
      ]
    }
  );
}
function TMinus({
  from = 10,
  beat = 8,
  title = "Liftoff",
  subtitle = "remocn 2.0 is live",
  stage = "Stage 1",
  status = "Go",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const u = Math.min(W / 1280, H / 720);
  const start = Math.max(1, Math.floor(from));
  const zeroAt = FIRST + (start - 1) * beat;
  const liftAt = zeroAt + 3;
  const ticks = t < FIRST ? 0 : Math.min(start, 1 + Math.floor((t - FIRST) / beat));
  const n = start - ticks;
  const tickAt = ticks === 0 ? 0 : FIRST + (ticks - 1) * beat;
  const lifted = t >= liftAt;
  const upS = lifted ? 1 + Math.floor((t - liftAt) / fps) : 0;
  const upAt = lifted ? liftAt + (upS - 1) * fps : tickAt;
  const clock = lifted ? clockText("+", upS) : clockText("–", n);
  const prevClock = lifted ? upS === 1 ? clockText("–", 0) : clockText("+", upS - 1) : ticks === 0 ? clock : clockText("–", n + 1);
  const rollP = SLAM(ramp(t, upAt - 1.5, lifted && upS === 1 ? 7 : 4));
  const snap = ticks === 0 ? 0 : kick(t - tickAt, 5);
  const numScale = (1 + 0.045 * snap) * (n === 0 ? 1 + 0.03 * kick(t - zeroAt, 3) : 1);
  const intro = SLAM(ramp(t, -4, 10));
  const warm = Easing.bezier(
    0.65,
    0,
    0.35,
    1
  )(ramp(t, FIRST + (start - 3) * beat, 3 * beat));
  const fire = SLAM(ramp(t, zeroAt, 16));
  const hit = kick(t - zeroAt - 1, 7);
  const breathe = lifted ? Math.sin((t - liftAt) / 14) * 0.5 + 0.5 : 0;
  const titleIn = SLAM(ramp(t, liftAt, 8));
  const titleHit = kick(t - (liftAt + 4), 8);
  const subIn = SLAM(ramp(t, liftAt + 9, 10));
  const numFs = 330 * u;
  const numCY = H / 2 + 22 * u;
  const titleFs = 210 * u;
  const titleCY = H / 2 - 4 * u;
  const clockFs = 34 * u;
  const clockY = lifted ? interpolate(
    titleIn,
    [0, 1],
    [numCY - numFs * 0.5 - 70 * u, titleCY - titleFs * 0.5 - 62 * u]
  ) : numCY - numFs * 0.5 - 70 * u;
  const margin = 56 * u;
  const flick = (k, every) => hash(Math.floor(t / every) * 13 + k);
  const lox = (99.6 + flick(1, 3) * 0.3).toFixed(1);
  const rp1 = (99.8 + flick(2, 4) * 0.2).toFixed(1);
  const press = (3.4 + flick(3, 3) * 0.05).toFixed(2);
  const sinceLift = Math.max(0, t - liftAt) / fps;
  const kmh = Math.round(sinceLift * sinceLift * 38);
  const alt = (sinceLift * sinceLift * 0.012).toFixed(2);
  const label = {
    fontFamily: mono,
    fontWeight: 400,
    fontSize: 15 * u,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: c.dim,
    lineHeight: 1.6,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums"
  };
  const value = {
    color: c.ink,
    fontWeight: 500
  };
  const bloom = (size) => [
    `radial-gradient(${size * 0.9}% ${size * 0.62}% at 50% 112%, ${HALO[0]} 0%, ${HALO[1]} 20%, color-mix(in oklab, ${HALO[2]} 85%, transparent) 42%, color-mix(in oklab, ${HALO[3]} 55%, transparent) 66%, transparent 86%)`
  ].join(", ");
  const bloomSize = interpolate(fire, [0, 1], [26, 100]) + breathe * 4;
  const bloomOp = c.bloomOp * (lifted || t >= zeroAt ? interpolate(fire, [0, 0.4, 1], [0.6, 1, 0.92]) : 0);
  const blink = Math.floor(t / 12) % 2 === 0 ? 1 : 0.3;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: c.stage, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          background: `radial-gradient(60% 34% at 50% 108%, color-mix(in oklab, ${HALO[1]} 70%, transparent) 0%, color-mix(in oklab, ${HALO[2]} 35%, transparent) 45%, transparent 75%)`,
          opacity: warm * (1 - fire) * (theme === "dark" ? 1 : 0.7)
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          background: bloom(bloomSize),
          opacity: bloomOp
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: c.grain }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          ...label,
          position: "absolute",
          left: margin,
          top: margin - 8 * u,
          opacity: boot(t, 2)
        },
        children: [
          /* @__PURE__ */ jsx("div", { children: stage }),
          /* @__PURE__ */ jsxs("div", { children: [
            "Vehicle ",
            /* @__PURE__ */ jsx("span", { style: value, children: lifted ? "Ascent" : "Pad 39" })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          ...label,
          position: "absolute",
          right: margin,
          top: margin - 8 * u,
          textAlign: "right",
          opacity: boot(t, 4)
        },
        children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 10 * u
              },
              children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      width: 8 * u,
                      height: 8 * u,
                      background: accent,
                      opacity: lifted ? 1 : blink
                    }
                  }
                ),
                "Status ",
                /* @__PURE__ */ jsx("span", { style: value, children: status })
              ]
            }
          ),
          /* @__PURE__ */ jsxs("div", { children: [
            "Range ",
            /* @__PURE__ */ jsx("span", { style: value, children: lifted ? "Clear" : "Green" })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...label,
          position: "absolute",
          left: margin,
          bottom: margin - 8 * u,
          opacity: boot(t, 6)
        },
        children: lifted ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { children: [
            "Speed ",
            /* @__PURE__ */ jsx("span", { style: value, children: kmh }),
            " km/h"
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            "Alt ",
            /* @__PURE__ */ jsx("span", { style: value, children: alt }),
            " km"
          ] })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { children: [
            "LOX ",
            /* @__PURE__ */ jsx("span", { style: value, children: lox }),
            "%"
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            "RP-1 ",
            /* @__PURE__ */ jsx("span", { style: value, children: rp1 }),
            "%"
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          ...label,
          position: "absolute",
          right: margin,
          bottom: margin - 8 * u,
          textAlign: "right",
          opacity: boot(t, 8)
        },
        children: [
          /* @__PURE__ */ jsxs("div", { children: [
            "Tank press ",
            /* @__PURE__ */ jsx("span", { style: value, children: press }),
            " bar"
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            "Engines ",
            /* @__PURE__ */ jsx("span", { style: value, children: t >= zeroAt ? "9 / 9" : "Chill" })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: clockY,
          display: "flex",
          justifyContent: "center",
          fontFamily: mono,
          fontWeight: 400,
          fontSize: clockFs,
          lineHeight: 1.1,
          letterSpacing: "0.06em",
          color: lifted ? c.ink : c.dim,
          fontVariantNumeric: "tabular-nums",
          opacity: intro
        },
        children: clock.split("").map((ch, i) => /* @__PURE__ */ jsx(RollChar, { prev: prevClock[i] ?? ch, next: ch, p: rollP }, i))
      }
    ),
    !lifted ? /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: numCY - numFs / 2,
          height: numFs,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: mono,
          fontWeight: 500,
          fontSize: numFs,
          lineHeight: 1,
          letterSpacing: "-0.05em",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          transform: `translateY(${(1 - intro) * 40 * u}px) scale(${numScale})`,
          opacity: intro
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { color: c.faint }, children: "T–" }),
          /* @__PURE__ */ jsx("span", { style: { color: c.ink }, children: n })
        ]
      }
    ) : null,
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: titleCY - titleFs / 2,
          height: titleFs,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: mono,
          fontWeight: 500,
          fontSize: titleFs,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
          color: c.title,
          opacity: lifted ? ramp(titleIn, 0, 0.2) : 0,
          transform: `scale(${(1.24 - 0.24 * titleIn) * (1 + 0.02 * titleHit)})`
        },
        children: title
      }
    ),
    subtitle ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          right: 0,
          top: titleCY + titleFs * 0.5 + 18 * u,
          display: "flex",
          justifyContent: "center",
          fontFamily: mono,
          fontWeight: 400,
          fontSize: 30 * u,
          letterSpacing: "0.02em",
          color: c.ink,
          whiteSpace: "nowrap",
          opacity: subIn,
          transform: `translateY(${(1 - subIn) * 24 * u}px)`
        },
        children: subtitle
      }
    ) : null,
    hit > 0 ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          background: c.hit,
          opacity: hit
        }
      }
    ) : null
  ] });
}
export {
  TMinus
};
