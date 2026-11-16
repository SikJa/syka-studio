/*
 * Launch Date: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/launch-date
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Sora) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Sora
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Sora", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/launch-date/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sora } = loadFont("normal", {
  weights: ["300", "400", "500"],
  subsets: ["latin"]
});
var HALO = ["#fff4ec", "#ffb36b", "#e2457a", "#3d4dff"];
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_PUSH = Easing.bezier(0.5, 0, 0.3, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN = Easing.bezier(0.55, 0, 0.9, 0.4);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var PALETTES = {
  dark: {
    bg: "#0A0A0B",
    stage: "rgba(255,255,255,0.055)",
    fg: "#F3F2EF",
    muted: "#85848A",
    faint: "#4A4A50",
    line: "rgba(255,255,255,0.13)",
    lit: "rgba(255,255,255,0.075)",
    grain: 0.065,
    /** Peak opacity of the halo behind the lockup. */
    halo: 1,
    /** Halo ring stops, top-left → bottom-right, before the accent. */
    haloStops: [HALO[0], HALO[1], HALO[2]]
  },
  light: {
    bg: "#F5F4F0",
    stage: "rgba(255,255,255,0.85)",
    fg: "#121214",
    muted: "#6E6C67",
    faint: "#B9B6AE",
    line: "rgba(18,18,20,0.13)",
    lit: "rgba(18,18,20,0.05)",
    grain: 0.045,
    halo: 0.9,
    haloStops: [HALO[1], HALO[1], HALO[2]]
  }
};
function weekday(year, month, day) {
  const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  const y = month < 3 ? year - 1 : year;
  const sun0 = (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + t[month - 1] + day) % 7;
  return (sun0 + 6) % 7;
}
function daysIn(year, month) {
  if (month === 2) {
    const leap = year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
    return leap ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}
var pad = (n) => String(n).padStart(2, "0");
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
              seed: 11,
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
function DayCell({
  t,
  day,
  col,
  row,
  cellW,
  cellH,
  hero,
  launchDay,
  heroRow,
  heroCol,
  p,
  u
}) {
  const appear = interpolate(t, [8 + row * 2.5, 24 + row * 2.5], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const step = 28 / Math.max(1, launchDay);
  const hit = 16 + (day - 1) * step;
  const swept = day <= launchDay;
  const flash = swept ? interpolate(t, [hit, hit + 3, hit + 14], [0, 1, 0], CLAMP) : 0;
  const after = swept ? interpolate(t, [hit, hit + 10], [0, 1], CLAMP) : 0;
  const numO = appear * (0.38 + 0.62 * flash + 0.22 * after * (1 - flash));
  const dist = Math.hypot(col - heroCol, (row - heroRow) * 1.3);
  const f0 = 90 + dist * 2.2;
  const fall = interpolate(t, [f0, f0 + 18], [0, 1], {
    ...CLAMP,
    easing: EASE_IN
  });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        left: col * cellW,
        top: row * cellH,
        width: cellW,
        height: cellH,
        transform: `perspective(${900 * u}px) translateY(${fall * cellH * 0.9}px) rotateX(${-fall * 55}deg)`,
        transformOrigin: "50% 100%",
        opacity: 1 - fall
      },
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 1.5 * u,
              borderRadius: 6 * u,
              background: p.lit,
              opacity: flash + (hero ? after * 0.9 : after * 0.25)
            }
          }
        ),
        hero ? null : /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: sora,
              fontWeight: 300,
              fontSize: cellH * 0.3,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.02em",
              color: p.fg,
              opacity: numO
            },
            children: day
          }
        )
      ]
    }
  );
}
function LaunchDate({
  date = { month: 10, day: 30, year: 2026 },
  label = "Coming soon",
  order = "month-day",
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = height / 720;
  const p = PALETTES[theme];
  const month = Math.min(12, Math.max(1, Math.round(date.month)));
  const total = daysIn(date.year, month);
  const launchDay = Math.min(total, Math.max(1, Math.round(date.day)));
  const lead = weekday(date.year, month, 1);
  const rows = Math.ceil((lead + total) / 7);
  const cellH = Math.min(height * 0.64, height) / (rows + 1.7);
  const cellW = Math.min(cellH * 1.38, width * 0.62 / 7);
  const gridW = cellW * 7;
  const headH = cellH * 1.1;
  const dowH = cellH * 0.6;
  const gridH = headH + dowH + rows * cellH;
  const bodyTop = headH + dowH;
  const heroIdx = lead + launchDay - 1;
  const heroCol = heroIdx % 7;
  const heroRow = Math.floor(heroIdx / 7);
  const heroGX = (heroCol + 0.5) * cellW;
  const heroGY = bodyTop + (heroRow + 0.5) * cellH;
  const cx = width / 2;
  const cy = height * 0.5;
  const push = interpolate(t, [20, 90], [0, 1], {
    ...CLAMP,
    easing: EASE_PUSH
  });
  const S = 2.5;
  const s = interpolate(push, [0, 1], [0.94, S]) * interpolate(t, [0, 20], [0.97, 1], CLAMP);
  const fx = interpolate(push, [0, 1], [gridW / 2, heroGX]);
  const fy = interpolate(push, [0, 1], [gridH / 2, heroGY]);
  const toScreen = (gx, gy) => ({
    x: cx + (gx - fx) * s,
    y: cy + (gy - fy) * s
  });
  const gridOrigin = toScreen(0, 0);
  const dof = interpolate(push, [0.35, 1], [0, 2.4 * u], CLAMP);
  const linesOut = interpolate(t, [86, 104], [1, 0], CLAMP);
  const headOut = interpolate(t, [60, 84], [1, 0], CLAMP);
  const F = Math.min(height * 0.34, width * 0.7 / 2.7);
  const groupW = F * 1.14;
  const dotW = F * 0.27;
  const lockW = groupW * 2 + dotW;
  const lockCY = height * 0.45;
  const lockLeft = cx - lockW / 2;
  const dayFirst = order === "day-month";
  const daySlotX = dayFirst ? lockLeft + groupW / 2 : lockLeft + lockW - groupW / 2;
  const dotD = F * 0.135;
  const dotX = cx;
  const dotY = lockCY + F * 0.364 - dotD / 2;
  const hand = interpolate(t, [92, 120], [0, 1], { ...CLAMP, easing: EASE_IO });
  const heroCell = toScreen(heroGX, heroGY);
  const heroFont0 = cellH * 0.3 * s;
  const heroX = interpolate(hand, [0, 1], [heroCell.x, daySlotX]);
  const heroY = interpolate(hand, [0, 1], [heroCell.y, lockCY]);
  const heroFont = interpolate(hand, [0, 1], [heroFont0, F]);
  const heroWeight = 300;
  const heroTrack = interpolate(hand, [0, 1], [-0.02, -0.06]);
  const heroAppear = interpolate(
    t,
    [8 + heroRow * 2.5, 24 + heroRow * 2.5],
    [0, 1],
    { ...CLAMP, easing: EASE_OUT }
  );
  const heroHit = 16 + (launchDay - 1) * (28 / Math.max(1, launchDay));
  const heroLit = interpolate(t, [heroHit, heroHit + 3], [0.38, 1], CLAMP);
  const draw = interpolate(t, [64, 90], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const ringW0 = Math.max(2, 2.5 * u * (s / S));
  const rideR = heroFont * interpolate(hand, [0, 1], [1.2, 0.7]);
  const rideW = ringW0 * interpolate(hand, [0, 1], [1, 1.7]);
  const shrink = interpolate(t, [114, 136], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const close = interpolate(t, [124, 134], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const outerR = interpolate(shrink, [0, 1], [rideR + rideW / 2, dotD / 2]);
  const ringW = Math.min(outerR, interpolate(close, [0, 1], [rideW, outerR]));
  const ringR = outerR - ringW / 2;
  const ringX = interpolate(shrink, [0, 1], [heroX, dotX]);
  const ringY = interpolate(shrink, [0, 1], [heroY, dotY]);
  const ringBox = ringR + ringW + 4;
  const circ = 2 * Math.PI * ringR;
  const ringId = `ring${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const echo = interpolate(t, [124, 164], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const echoR = dotD / 2 + (height * 0.37 - dotD / 2) * echo;
  const echoO = interpolate(t, [124, 130], [0, 1], CLAMP);
  const haloSpin = interpolate(t, [124, 195], [-30, 10], CLAMP);
  const haloId = `halo${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const blurId = `hb${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const other = interpolate(t, [128, 152], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const labelP = (d) => interpolate(t, [140 + d, 164 + d], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const labelTop = lockCY + F * 0.5 + 40 * u;
  const otherValue = pad(month);
  const fullDate = `${WEEKDAYS[weekday(date.year, month, launchDay)]}, ${MONTHS[month - 1]} ${launchDay}, ${date.year}`;
  const lines = [];
  for (let r = 0; r <= rows; r++) {
    const d = r * 2;
    const k = interpolate(t, [d, d + 16], [0, 1], {
      ...CLAMP,
      easing: EASE_IO
    });
    lines.push(
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: 0,
            top: bodyTop + r * cellH,
            width: gridW,
            height: Math.max(1, u),
            background: p.line,
            transformOrigin: "0 50%",
            transform: `scaleX(${k})`
          }
        },
        `h${r}`
      )
    );
  }
  for (let c = 1; c < 7; c++) {
    const d = 4 + c * 2;
    const k = interpolate(t, [d, d + 16], [0, 1], {
      ...CLAMP,
      easing: EASE_IO
    });
    lines.push(
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: c * cellW,
            top: bodyTop,
            width: Math.max(1, u),
            height: rows * cellH,
            background: p.line,
            transformOrigin: "50% 0",
            transform: `scaleY(${k})`
          }
        },
        `v${c}`
      )
    );
  }
  const cells = [];
  for (let d = 1; d <= total; d++) {
    const i = lead + d - 1;
    cells.push(
      /* @__PURE__ */ jsx(
        DayCell,
        {
          t,
          day: d,
          col: i % 7,
          row: Math.floor(i / 7),
          cellW,
          cellH,
          hero: d === launchDay,
          launchDay,
          heroRow,
          heroCol,
          p,
          u
        },
        d
      )
    );
  }
  const drift = interpolate(t, [90, 195], [1, 1.035], CLAMP);
  const headIn = interpolate(t, [4, 26], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 60% 70% at 50% 40%, ${p.stage}, transparent 75%)`
        }
      }
    ),
    /* @__PURE__ */ jsxs(AbsoluteFill, { style: { transform: `scale(${drift})` }, children: [
      echoO > 0 ? /* @__PURE__ */ jsxs(
        "svg",
        {
          width,
          height,
          style: { position: "absolute", inset: 0, overflow: "visible" },
          "aria-hidden": true,
          children: [
            /* @__PURE__ */ jsxs("defs", { children: [
              /* @__PURE__ */ jsxs(
                "linearGradient",
                {
                  id: haloId,
                  gradientUnits: "userSpaceOnUse",
                  x1: dotX - echoR,
                  y1: lockCY - echoR,
                  x2: dotX + echoR,
                  y2: lockCY + echoR,
                  gradientTransform: `rotate(${haloSpin} ${dotX} ${lockCY})`,
                  children: [
                    /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: p.haloStops[0] }),
                    /* @__PURE__ */ jsx("stop", { offset: "38%", stopColor: p.haloStops[1] }),
                    /* @__PURE__ */ jsx("stop", { offset: "70%", stopColor: p.haloStops[2] }),
                    /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: accent })
                  ]
                }
              ),
              /* @__PURE__ */ jsx("filter", { id: blurId, x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: 16 * u }) })
            ] }),
            /* @__PURE__ */ jsxs("g", { opacity: echoO * p.halo, children: [
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: dotX,
                  cy: lockCY,
                  r: echoR,
                  fill: "none",
                  stroke: `url(#${haloId})`,
                  strokeWidth: 34 * u,
                  filter: `url(#${blurId})`,
                  opacity: 0.55
                }
              ),
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: dotX,
                  cy: lockCY,
                  r: echoR,
                  fill: "none",
                  stroke: `url(#${haloId})`,
                  strokeWidth: interpolate(echo, [0, 1], [4, 1.6]) * u
                }
              )
            ] })
          ]
        }
      ) : null,
      /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            left: gridOrigin.x,
            top: gridOrigin.y,
            width: gridW,
            height: gridH,
            transformOrigin: "0 0",
            transform: `scale(${s})`,
            filter: dof > 0.05 ? `blur(${dof / s}px)` : void 0
          },
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: cellW * 0.12,
                  right: cellW * 0.12,
                  top: 0,
                  height: headH,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: headIn * headOut,
                  transform: `translateY(${(1 - headIn) * 10 * u}px)`
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        fontFamily: sora,
                        fontWeight: 500,
                        fontSize: cellH * 0.5,
                        letterSpacing: "-0.04em",
                        color: p.fg
                      },
                      children: MONTHS[month - 1]
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        fontFamily: sora,
                        fontWeight: 400,
                        fontSize: cellH * 0.3,
                        letterSpacing: "-0.02em",
                        fontVariantNumeric: "tabular-nums",
                        color: p.muted
                      },
                      children: date.year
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
                  left: 0,
                  top: headH,
                  width: gridW,
                  height: dowH,
                  display: "flex",
                  opacity: headIn * headOut
                },
                children: WEEKDAYS.map((w, i) => /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      width: cellW,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: sora,
                      fontWeight: 400,
                      fontSize: cellH * 0.17,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: i > 4 ? p.faint : p.muted
                    },
                    children: w.slice(0, 3)
                  },
                  w
                ))
              }
            ),
            /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, opacity: linesOut }, children: lines }),
            /* @__PURE__ */ jsx("div", { style: { position: "absolute", left: 0, top: bodyTop }, children: cells })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "svg",
        {
          width: ringBox * 2,
          height: ringBox * 2,
          viewBox: `${-ringBox} ${-ringBox} ${ringBox * 2} ${ringBox * 2}`,
          style: {
            position: "absolute",
            left: ringX - ringBox,
            top: ringY - ringBox,
            overflow: "visible"
          },
          "aria-hidden": true,
          children: [
            /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
              "linearGradient",
              {
                id: ringId,
                gradientUnits: "userSpaceOnUse",
                x1: -ringBox,
                y1: -ringBox,
                x2: ringBox,
                y2: ringBox,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: "8%", stopColor: HALO[1] }),
                  /* @__PURE__ */ jsx("stop", { offset: "50%", stopColor: HALO[2] }),
                  /* @__PURE__ */ jsx("stop", { offset: "92%", stopColor: accent })
                ]
              }
            ) }),
            /* @__PURE__ */ jsx(
              "circle",
              {
                r: ringR,
                fill: "none",
                stroke: `url(#${ringId})`,
                strokeWidth: ringW,
                strokeLinecap: "round",
                strokeDasharray: circ,
                strokeDashoffset: circ * (1 - draw),
                transform: "rotate(-118)"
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
            left: heroX - F * 2,
            top: heroY - F,
            width: F * 4,
            height: F * 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: sora,
            fontWeight: heroWeight,
            fontSize: heroFont,
            lineHeight: 1,
            letterSpacing: `${heroTrack}em`,
            fontVariantNumeric: "tabular-nums",
            color: p.fg,
            opacity: heroAppear * heroLit,
            filter: dof > 0.05 && hand < 0.01 ? `blur(${dof * 0.15}px)` : void 0
          },
          children: pad(launchDay)
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: dayFirst ? cx + dotW / 2 : lockLeft,
            top: lockCY - F,
            width: groupW,
            height: F * 2,
            overflow: "hidden"
          },
          children: /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: sora,
                fontWeight: 300,
                fontSize: F,
                lineHeight: 1,
                letterSpacing: "-0.06em",
                fontVariantNumeric: "tabular-nums",
                color: p.fg,
                opacity: other,
                transform: `translateX(${(dayFirst ? -1 : 1) * (1 - other) * groupW * 0.55}px)`
              },
              children: otherValue
            }
          )
        }
      ),
      /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: labelTop,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16 * u,
            fontFamily: sora,
            fontSize: 21 * u,
            lineHeight: 1
          },
          children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  color: p.fg,
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                  opacity: labelP(0),
                  transform: `translateY(${(1 - labelP(0)) * 12 * u}px)`
                },
                children: label
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  width: Math.max(1, u),
                  height: 20 * u,
                  background: p.line,
                  transform: `scaleY(${labelP(3)})`
                }
              }
            ),
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  color: p.muted,
                  fontWeight: 400,
                  letterSpacing: "-0.015em",
                  fontVariantNumeric: "tabular-nums",
                  opacity: labelP(6),
                  transform: `translateY(${(1 - labelP(6)) * 12 * u}px)`
                },
                children: fullDate
              }
            )
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  LaunchDate
};
