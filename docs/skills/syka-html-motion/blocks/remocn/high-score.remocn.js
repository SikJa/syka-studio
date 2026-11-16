/*
 * High Score: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/high-score
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Manrope, Silkscreen -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Geist
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Geist", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:Manrope
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("Manrope", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// fuente:Silkscreen
import { cargarFuente as cargarFuente3 } from "./isla/fuentes";
var loadFont3 = (estilo, opciones) => cargarFuente3("Silkscreen", estilo, opciones);
var fontFamily3 = loadFont3().fontFamily;

// ../references/remocn/registry/remocn/high-score/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: pixel } = loadFont3("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var { fontFamily: geist } = loadFont("normal", {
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
var ROW_IN = 6;
var ROW_STAGGER = 3;
var BAND_IN = 22;
var RACE_AT = 28;
var PASS = [44, 53, 61, 68, 74];
var MOVE = 6;
var LAND = 86;
var LETTERS_AT = 89;
var LETTER_GAP = 4;
var FLASH_AT = 102;
var LOGO_AT = 118;
var SLAM = Easing.bezier(0.12, 0.9, 0.25, 1);
var OUT = Easing.bezier(0.22, 1, 0.36, 1);
var INOUT = Easing.bezier(0.65, 0, 0.25, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var DITHER = ["#2B3DD8", "#FF6A3D", "#FFD9A8"];
var THEMES = {
  dark: {
    stage: "#08080A",
    ink: "#F3F2EF",
    dim: "#6E6D74",
    rule: "#1E1E23",
    flashStops: [DITHER[2], DITHER[1], "#8C7BFF"]
  },
  light: {
    stage: "#F5F4F0",
    ink: "#121214",
    dim: "#8E8D86",
    rule: "#E2E0D9",
    flashStops: ["#F0782E", "#E2452A", DITHER[0]]
  }
};
var RANKS = ["1ST", "2ND", "3RD", "4TH", "5TH"];
function ramp(t, from, len) {
  return interpolate(t, [from, from + len], [0, 1], CLAMP);
}
function hexToRgb(h) {
  const n = Number.parseInt(h.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
function mix(a, b, k) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * k));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
function steppedGradient(angle, stops, steps) {
  const parts = [];
  for (let i = 0; i < steps; i++) {
    const k = i / (steps - 1);
    const seg = Math.min(stops.length - 2, Math.floor(k * (stops.length - 1)));
    const local = k * (stops.length - 1) - seg;
    const col = mix(stops[seg], stops[seg + 1], local);
    parts.push(
      `${col} ${(i / steps * 100).toFixed(2)}% ${((i + 1) / steps * 100).toFixed(2)}%`
    );
  }
  return `linear-gradient(${angle}deg, ${parts.join(", ")})`;
}
function formatScore(n) {
  return Math.max(0, Math.round(n)).toLocaleString("en-US");
}
function shake(t, at, len, amp) {
  const d = Math.floor(t - at);
  if (d < 0 || d >= len) return { x: 0, y: 0 };
  const k = (1 - d / len) ** 2;
  return {
    x: amp * k * Math.sin(d * 2.4 + 0.6),
    y: amp * 0.6 * k * Math.cos(d * 3.1 + 0.3)
  };
}
function HighScore({
  rows = [
    { name: "ACE", score: 870450 },
    { name: "JFK", score: 812300 },
    { name: "MAX", score: 640120 },
    { name: "ZOE", score: 455900 },
    { name: "BOB", score: 310050 }
  ],
  player = "RMC",
  playerScore = 999990,
  title = "HIGH SCORES",
  flash = "NEW HIGH SCORE",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const u = Math.min(W / 1280, H / 720);
  const table = rows.slice(0, 5);
  const n = table.length;
  const passes = PASS.slice(PASS.length - n);
  const passAt = (i) => passes[n - 1 - i];
  const fs = 52 * u;
  const cell = fs * 0.76;
  const comma = fs * 0.4;
  const rowH = 74 * u;
  const tableW = 860 * u;
  const x0 = (W - tableW) / 2;
  const top = 0.27 * H;
  const slotY = (pos) => top + (pos - 0.5) * rowH;
  const nameX = x0 + 250 * u;
  const lastPass = passes[n - 1] ?? RACE_AT;
  const keysT = [RACE_AT, ...passes];
  const keysV = [0, ...[...table].reverse().map((r) => r.score)];
  let score;
  if (t <= lastPass) {
    score = interpolate(t, keysT, keysV, CLAMP);
  } else {
    score = interpolate(
      t,
      [lastPass, LAND],
      [keysV[keysV.length - 1], playerScore],
      { ...CLAMP, easing: Easing.bezier(0.22, 1, 0.36, 1) }
    );
  }
  score = Math.round(score / 10) * 10;
  const climbs = passes.map((p) => OUT(ramp(t, p, MOVE)));
  const playerPos = n + 1 - climbs.reduce((a, b) => a + b, 0);
  const rowPos = (i) => i + 1 + SLAM(ramp(t, passAt(i), MOVE));
  const land = t >= LAND;
  const sh = shake(t, LAND, 8, 7 * u);
  const impact = land ? Math.max(0, 1 - (t - LAND) / 7) : 0;
  const bleed = INOUT(ramp(t, LAND + 1, 10));
  const dimRest = OUT(ramp(t, FLASH_AT + 2, 12));
  const titleIn = OUT(ramp(t, 0, 10));
  const titleOut = ramp(t, FLASH_AT - 3, 3);
  const flashIn = SLAM(ramp(t, FLASH_AT, 6));
  const fd = t - FLASH_AT;
  const flashOn = t >= FLASH_AT && !(fd >= 9 && fd < 12) && !(fd >= 15 && fd < 18);
  const logoP = OUT(ramp(t, LOGO_AT, 10));
  const push = interpolate(t, [FLASH_AT, FLASH_AT + 60], [1, 1.05], {
    ...CLAMP,
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  });
  const pixelText = (text, color, size = fs, extra) => /* @__PURE__ */ jsx("div", { style: { display: "flex", ...extra }, children: text.split("").map((ch, k) => {
    const isComma = ch === ",";
    return /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          width: isComma ? comma * size / fs : cell * size / fs,
          textAlign: "center",
          fontFamily: pixel,
          fontWeight: 400,
          fontSize: size,
          lineHeight: 1,
          color
        },
        children: ch
      },
      k
    );
  }) });
  const scoreText = (value, color) => pixelText(value, color, fs, {
    position: "absolute",
    right: x0,
    top: -fs / 2
  });
  const typed = Math.max(
    0,
    Math.min(player.length, Math.floor((t - LETTERS_AT) / LETTER_GAP) + 1)
  );
  const cursorOn = t >= LETTERS_AT - 6 && typed < player.length && Math.floor(t / 3) % 2 === 0;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: c.stage, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          transform: `translate(${sh.x}px, ${sh.y}px) scale(${push})`,
          transformOrigin: "50% 40%"
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: 0,
                width: W,
                top: 0.12 * H,
                display: "flex",
                justifyContent: "center",
                opacity: titleIn * (1 - titleOut),
                transform: `translateY(${(1 - titleIn) * 12 * u}px) scaleY(${1 - titleOut})`
              },
              children: pixelText(title, c.ink, 30 * u, { letterSpacing: 0 })
            }
          ),
          t >= FLASH_AT ? /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: 0,
                width: W,
                top: 0.12 * H - 24 * u,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${interpolate(flashIn, [0, 1], [1.45, 1])})`,
                opacity: flashOn ? ramp(t, FLASH_AT, 2) : 0
              },
              children: /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    fontFamily: pixel,
                    fontWeight: 400,
                    fontSize: 76 * u,
                    lineHeight: 1,
                    letterSpacing: "0.02em",
                    whiteSpace: "nowrap",
                    backgroundImage: steppedGradient(90, c.flashStops, 12),
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent"
                  },
                  children: flash
                }
              )
            }
          ) : null,
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                top: top - 42 * u,
                left: x0,
                width: tableW,
                height: 20 * u,
                fontFamily: geist,
                fontWeight: 500,
                fontSize: 14 * u,
                letterSpacing: "0.22em",
                color: c.dim,
                opacity: OUT(ramp(t, 4, 8)) * (1 - 0.5 * dimRest)
              },
              children: [
                /* @__PURE__ */ jsx("span", { style: { position: "absolute", left: 0 }, children: "RANK" }),
                /* @__PURE__ */ jsx("span", { style: { position: "absolute", left: nameX - x0 }, children: "NAME" }),
                /* @__PURE__ */ jsx("span", { style: { position: "absolute", right: 0 }, children: "SCORE" })
              ]
            }
          ),
          t >= BAND_IN ? /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                top: slotY(playerPos) - rowH / 2 + 4 * u,
                height: rowH - 8 * u,
                left: interpolate(bleed, [0, 1], [x0 - 26 * u, 0]),
                right: interpolate(bleed, [0, 1], [x0 - 26 * u, 0]),
                clipPath: `inset(0 ${(1 - OUT(ramp(t, BAND_IN, 7))) * 100}% 0 0)`,
                backgroundImage: steppedGradient(
                  90,
                  ["#F25A2E", "#C2456E", DITHER[0]],
                  16
                ),
                boxShadow: `inset 0 ${4 * u}px 0 rgba(255, 217, 168, 0.45), inset 0 ${-4 * u}px 0 rgba(10, 10, 30, 0.28)`
              },
              children: /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    inset: 0,
                    background: "#FFFFFF",
                    opacity: impact * 0.85
                  }
                }
              )
            }
          ) : null,
          table.map((_, k) => {
            const covered = t >= BAND_IN && Math.abs(playerPos - (k + 1)) < 0.5;
            const p = OUT(ramp(t, ROW_IN + k * ROW_STAGGER, 8));
            const dim = covered ? 0 : dimRest;
            return /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  left: x0,
                  top: slotY(k + 1) - fs / 2,
                  opacity: p * (1 - 0.6 * dim),
                  transform: `translateX(${(1 - p) * 60 * u}px)`
                },
                children: pixelText(RANKS[k], covered ? "#FFFFFF" : c.ink)
              },
              RANKS[k]
            );
          }),
          table.map((r, i) => {
            const pos = rowPos(i);
            const p = OUT(ramp(t, ROW_IN + i * ROW_STAGGER, 8));
            const off = OUT(ramp(t, passAt(i) + MOVE, 8));
            const gone = i === n - 1;
            const kickD = t - passAt(i);
            const kick = kickD >= 0 && kickD < 8 ? (1 - kickD / 8) ** 2 * 14 * u : 0;
            const y = slotY(pos) + (gone ? off * 30 * u : 0);
            return /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: 0,
                  width: W,
                  top: y,
                  height: 0,
                  opacity: p * (gone ? 1 - off : 1) * (1 - 0.6 * dimRest),
                  transform: `translateX(${(1 - p) * 60 * u + kick}px)`
                },
                children: [
                  pixelText(r.name, c.ink, fs, {
                    position: "absolute",
                    left: nameX,
                    top: -fs / 2
                  }),
                  scoreText(formatScore(r.score), c.ink)
                ]
              },
              r.name
            );
          }),
          t >= BAND_IN ? /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                left: 0,
                width: W,
                top: slotY(playerPos),
                height: 0,
                opacity: ramp(t, BAND_IN + 3, 3)
              },
              children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      position: "absolute",
                      left: nameX,
                      top: -fs / 2,
                      display: "flex"
                    },
                    children: player.split("").map((ch, k) => {
                      const shown = k < typed;
                      const isCursor = !shown && k === typed && cursorOn;
                      return /* @__PURE__ */ jsxs(
                        "div",
                        {
                          style: {
                            position: "relative",
                            width: cell,
                            height: fs,
                            display: "flex",
                            justifyContent: "center"
                          },
                          children: [
                            isCursor ? /* @__PURE__ */ jsx(
                              "div",
                              {
                                style: {
                                  position: "absolute",
                                  left: cell * 0.14,
                                  right: cell * 0.14,
                                  top: fs * 0.04,
                                  bottom: fs * 0.08,
                                  background: "#FFFFFF",
                                  boxShadow: `0 0 0 ${2 * u}px ${accent}`
                                }
                              }
                            ) : null,
                            /* @__PURE__ */ jsx(
                              "div",
                              {
                                style: {
                                  fontFamily: pixel,
                                  fontWeight: 400,
                                  fontSize: fs,
                                  lineHeight: 1,
                                  color: "#FFFFFF",
                                  opacity: shown ? 1 : isCursor ? 0 : 0.55,
                                  transform: shown ? `scale(${interpolate(ramp(t, LETTERS_AT + k * LETTER_GAP, 3), [0, 1], [1.35, 1])})` : void 0
                                },
                                children: shown ? ch : "_"
                              }
                            )
                          ]
                        },
                        k
                      );
                    })
                  }
                ),
                scoreText(formatScore(score), "#FFFFFF")
              ]
            }
          ) : null
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: 0.895 * H,
          display: "flex",
          justifyContent: "center",
          opacity: logoP,
          transform: `translateY(${(1 - logoP) * 16 * u}px)`
        },
        children: /* @__PURE__ */ jsx(RemocnLogo, { fontSize: 30 * u, color: c.ink })
      }
    )
  ] });
}
export {
  HighScore
};
