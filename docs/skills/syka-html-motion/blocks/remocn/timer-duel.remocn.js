/*
 * Timer Duel: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/timer-duel
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Space Grotesk) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:SpaceGrotesk
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("SpaceGrotesk", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/timer-duel/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sans } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var display = sans;
var READ_TRACK = -0.02;
function readoutEm(text) {
  let w = 0;
  for (const ch of text) w += (/[0-9]/.test(ch) ? 0.62 : 0.276) + READ_TRACK;
  return w - READ_TRACK;
}
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var START = 18;
var RUN = 32;
var CHASE = 50;
var STOP_AFTER = START + RUN;
var STOP_BEFORE = STOP_AFTER + CHASE;
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    stage: "rgba(255,255,255,0.05)",
    fg: "#F3F2EF",
    muted: "#85848A",
    dim: "#4A4A50",
    track: "rgba(243,242,239,0.12)",
    grain: 0.065,
    fluted: "linear-gradient(100deg, #2f7bff 0%, #6d7cf0 30%, #ff7a3d 72%, #ffe2c4 100%)",
    band: "linear-gradient(90deg, #1d2a8f 0%, #2f7bff 45%, #ff7a3d 100%)",
    glow: "color-mix(in oklab, #2f7bff 14%, transparent)"
  },
  light: {
    bg: "#F5F4F0",
    stage: "rgba(255,255,255,0.9)",
    fg: "#121214",
    muted: "#6E6C67",
    dim: "#B4B1A9",
    track: "rgba(18,18,20,0.12)",
    grain: 0.045,
    fluted: "linear-gradient(100deg, #1d2a8f 0%, #2f7bff 38%, #ff7a3d 100%)",
    band: "linear-gradient(90deg, #1d2a8f 0%, #2f7bff 45%, #ff7a3d 100%)",
    glow: "color-mix(in oklab, #ff7a3d 9%, transparent)"
  }
};
function format(sec, long) {
  const s = Math.max(0, sec);
  if (long) {
    const h = Math.floor(s / 3600);
    const m2 = Math.floor(s % 3600 / 60);
    const ss2 = Math.floor(s % 60);
    return `${h}:${String(m2).padStart(2, "0")}:${String(ss2).padStart(2, "0")}`;
  }
  const cs = Math.floor(s * 100 + 1e-6);
  const m = Math.floor(cs / 6e3);
  const ss = Math.floor(cs % 6e3 / 100);
  const c = cs % 100;
  return `${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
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
              seed: 41,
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
function Readout({
  text,
  size,
  color,
  lead,
  sep
}) {
  const cut = text.length - 4;
  let first = text.search(/[1-9]/);
  if (first < 0 || first > cut) first = cut;
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        fontFamily: display,
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: `${READ_TRACK}em`,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap"
      },
      children: text.split("").map((ch, i) => {
        const isSep = ch === ":" || ch === ".";
        const c = i < first ? lead : isSep ? sep : color;
        return /* @__PURE__ */ jsx("span", { style: { color: c }, children: ch }, `${i}-${ch}`);
      })
    }
  );
}
function TimerDuel({
  before = 2718.4,
  after = 70.9,
  beforeLabel = "Before",
  afterLabel = "With remocn",
  delta,
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = height / 720;
  const p = THEMES[theme];
  const slow = Math.max(before, after * 1.5);
  const fast = Math.max(0.01, Math.min(after, before));
  const long = slow >= 3600;
  const ratio = slow / fast;
  const deltaText = delta ?? `${ratio >= 10 ? Math.round(ratio) : ratio.toFixed(1)}× faster`;
  const r0 = fast / RUN;
  const clock = (f) => {
    if (f <= START) return 0;
    if (f <= STOP_AFTER) return (f - START) * r0;
    const dt = Math.min(CHASE, f - STOP_AFTER);
    const k = EASE_IO(dt / CHASE);
    return fast + r0 * dt + (slow - fast - r0 * CHASE) * k;
  };
  const c = clock(t);
  const left = Math.min(slow, c);
  const right = Math.min(fast, c);
  const appear = (d) => interpolate(t, [d, d + 18], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const rightStop = interpolate(
    t,
    [STOP_AFTER, STOP_AFTER + 2, STOP_AFTER + 16],
    [0, 1, 0],
    CLAMP
  );
  const rightLit = t >= STOP_AFTER;
  const freeze = interpolate(t, [STOP_BEFORE + 2, STOP_BEFORE + 16], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const leftStop = interpolate(
    t,
    [STOP_BEFORE, STOP_BEFORE + 2, STOP_BEFORE + 12],
    [0, 1, 0],
    CLAMP
  );
  const rise = interpolate(t, [STOP_BEFORE + 6, STOP_BEFORE + 36], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const deltaIn = interpolate(t, [STOP_BEFORE + 14, STOP_BEFORE + 38], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const hold = interpolate(
    t,
    [STOP_BEFORE + 38, STOP_BEFORE + 120],
    [0, 1],
    CLAMP
  );
  const size = Math.min(height * 0.16, width * 0.085);
  const sample = format(slow, long);
  const colW = size * (readoutEm(sample) + 0.08);
  const gapX = Math.max(width * 0.06, size * 0.6);
  const rowW = colW * 2 + gapX;
  const rowY = interpolate(rise, [0, 1], [height * 0.47, height * 0.31]);
  const rowScale = interpolate(rise, [0, 1], [1, 0.8]);
  const labelSize = 22 * u;
  const deltaSize = Math.min(height * 0.2, width * 0.11);
  const columns = [
    {
      key: "before",
      label: beforeLabel,
      text: format(left, long),
      fill: left / slow,
      color: freeze > 0.5 ? p.muted : p.fg,
      bar: p.fg,
      opacity: 1 - freeze * 0.35,
      pulse: leftStop,
      x: 0,
      d: 0
    },
    {
      key: "after",
      label: afterLabel,
      text: format(right, long),
      fill: right / slow,
      color: rightLit ? accent : p.fg,
      bar: p.band,
      opacity: 1,
      pulse: rightStop,
      x: colW + gapX,
      d: 3
    }
  ];
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: [
            `radial-gradient(ellipse 46% 40% at 50% ${70 - 3 * hold}%, ${p.glow}, transparent 72%)`,
            `radial-gradient(ellipse 60% 60% at 50% 42%, ${p.stage}, transparent 75%)`
          ].join(", ")
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: (width - rowW) / 2,
          top: rowY,
          width: rowW,
          height: 0,
          transform: `scale(${rowScale})`
        },
        children: columns.map((col) => {
          const a = appear(col.d);
          return /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                left: col.x,
                top: 0,
                width: colW,
                transform: `translateY(calc(-50% + ${(1 - a) * 16 * u}px))`,
                opacity: a
              },
              children: [
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: 10 * u,
                      marginBottom: size * 0.2,
                      fontFamily: sans,
                      fontWeight: 500,
                      fontSize: labelSize,
                      letterSpacing: "-0.01em",
                      color: p.muted
                    },
                    children: [
                      /* @__PURE__ */ jsx(
                        "div",
                        {
                          style: {
                            width: 8 * u,
                            height: 8 * u,
                            borderRadius: 8 * u,
                            background: col.key === "after" ? accent : p.muted,
                            boxShadow: `0 0 0 ${col.pulse * 6 * u}px ${col.key === "after" ? `${accent}33` : p.track}`
                          }
                        }
                      ),
                      col.label
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      opacity: col.opacity,
                      transformOrigin: "0% 60%",
                      transform: `scale(${1 + col.pulse * 0.02})`
                    },
                    children: /* @__PURE__ */ jsx(
                      Readout,
                      {
                        text: col.text,
                        size,
                        color: col.color,
                        lead: p.dim,
                        sep: col.key === "after" && rightLit ? accent : p.muted
                      }
                    )
                  }
                ),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      position: "relative",
                      marginTop: size * 0.26,
                      width: colW,
                      height: Math.max(1, u),
                      background: p.track
                    },
                    children: /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          left: 0,
                          top: col.key === "after" ? -1.5 * u : -u,
                          height: (col.key === "after" ? 4 : 3) * u,
                          borderRadius: 2 * u,
                          width: Math.max(c > 0 ? 3 * u : 0, colW * col.fill),
                          background: col.bar,
                          backgroundSize: `${colW}px 100%`,
                          opacity: col.opacity
                        }
                      }
                    )
                  }
                )
              ]
            },
            col.key
          );
        })
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width,
          top: height * 0.69,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(calc(-50% + ${(1 - deltaIn) * 26 * u}px)) scale(${1 + hold * 0.015})`,
          opacity: deltaIn,
          fontFamily: display,
          fontWeight: 500,
          fontSize: deltaSize,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap"
        },
        children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                color: "transparent",
                backgroundImage: p.fluted,
                backgroundSize: `${100 + 30 * hold}% 100%`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                padding: "0.06em 0.04em"
              },
              children: deltaText.split(" ")[0]
            }
          ),
          deltaText.includes(" ") ? /* @__PURE__ */ jsx("span", { style: { color: p.muted, marginLeft: deltaSize * 0.24 }, children: deltaText.slice(deltaText.indexOf(" ") + 1) }) : null
        ]
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  TimerDuel
};
