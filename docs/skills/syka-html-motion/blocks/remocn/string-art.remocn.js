/*
 * String Art: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/string-art
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/string-art/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var stringArtDefaults = {
  pins: 200,
  from: 2,
  to: 4,
  stringFrames: 60,
  morphFrames: 240,
  sweep: 0.08,
  sweepSpeed: 0.9,
  threadOpacity: 0.42,
  showLabel: true,
  speed: 1,
  background: "#111111",
  color: "#FFFFFF",
  accent: "#E5322D"
};
var TAU = Math.PI * 2;
var MORPH_DELAY = 24;
var HOLD = 0.3;
var SWEEP_BUCKETS = 4;
var fmt = (n) => Math.round(n * 10) / 10;
function StringArt({
  pins = stringArtDefaults.pins,
  from = stringArtDefaults.from,
  to = stringArtDefaults.to,
  stringFrames: stringFramesProp = stringArtDefaults.stringFrames,
  morphFrames: morphFramesProp = stringArtDefaults.morphFrames,
  sweep = stringArtDefaults.sweep,
  sweepSpeed = stringArtDefaults.sweepSpeed,
  threadOpacity = stringArtDefaults.threadOpacity,
  showLabel = stringArtDefaults.showLabel,
  speed = stringArtDefaults.speed,
  background = stringArtDefaults.background,
  color = stringArtDefaults.color,
  accent = stringArtDefaults.accent
}) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const n = Math.max(8, Math.round(pins));
  const unit = Math.min(width, height) / 720;
  const radius = Math.min(width, height) * 0.42;
  const cx = width / 2;
  const cy = height / 2;
  const time = frame * speed;
  const stringFrames = Math.max(1, stringFramesProp);
  const morphFrames = Math.max(1, morphFramesProp);
  const strung = interpolate(time, [0, stringFrames], [0, n], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad)
  });
  const morphStart = stringFrames + MORPH_DELAY;
  const span = to - from;
  const steps = Math.max(1, Math.ceil(Math.abs(span) - 1e-6));
  const u = interpolate(time, [morphStart, morphStart + morphFrames], [0, steps], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  }) - 1e-9;
  const step = Math.max(0, Math.floor(u));
  const within = Easing.inOut(Easing.cubic)(
    Math.min(1, Math.max(0, (u - step) / (1 - HOLD)))
  );
  const k = from + span * Math.min(steps, step + within) / steps;
  const point = (index) => {
    const a = Math.PI + TAU * index / n;
    return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius };
  };
  const xy = (p) => `${fmt(p.x)} ${fmt(p.y)}`;
  let threads = "";
  const accents = new Array(SWEEP_BUCKETS).fill("");
  const whole = Math.floor(strung);
  const head = strung + Math.max(0, time - stringFrames) * sweepSpeed;
  const tail = Math.max(0, sweep) * n;
  for (let i = 0; i < Math.ceil(strung); i++) {
    const start = point(i);
    const end = point(k * i);
    const f = i < whole ? 1 : strung - whole;
    const tip = {
      x: start.x + (end.x - start.x) * f,
      y: start.y + (end.y - start.y) * f
    };
    const d = `M ${xy(start)} L ${xy(tip)} `;
    const behind = ((head - i) % n + n) % n;
    if (tail > 0 && behind < tail) {
      accents[Math.min(SWEEP_BUCKETS - 1, Math.floor(behind / tail * SWEEP_BUCKETS))] += d;
    } else threads += d;
  }
  let pinDots = "";
  const pr = 1.6 * unit;
  for (let i = 0; i < n; i++) {
    const { x, y } = point(i);
    pinDots += `M ${fmt(x - pr)} ${fmt(y)} a ${fmt(pr)} ${fmt(pr)} 0 1 0 ${fmt(pr * 2)} 0 a ${fmt(pr)} ${fmt(pr)} 0 1 0 ${fmt(-pr * 2)} 0 `;
  }
  const pinsIn = interpolate(time, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const labelIn = interpolate(
    time,
    [stringFrames - 10, stringFrames + 6],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }
  );
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { backgroundColor: background }, children: [
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width: "100%",
        height: "100%",
        viewBox: `0 0 ${width} ${height}`,
        role: "img",
        "aria-label": "String art times table",
        style: { display: "block" },
        children: [
          /* @__PURE__ */ jsx("path", { d: pinDots, fill: color, fillOpacity: 0.55 * pinsIn }),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: threads,
              fill: "none",
              stroke: color,
              strokeOpacity: threadOpacity,
              strokeWidth: unit,
              strokeLinecap: "round"
            }
          ),
          /* @__PURE__ */ jsx("g", { fill: "none", stroke: accent, strokeLinecap: "round", children: accents.map((d, b) => /* @__PURE__ */ jsx(
            "path",
            {
              d,
              strokeOpacity: 1 - b / SWEEP_BUCKETS,
              strokeWidth: unit * (1.6 - b * 0.15)
            },
            b
          )) })
        ]
      }
    ),
    showLabel ? /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: width * 0.06,
          bottom: height * 0.08,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 22 * unit,
          letterSpacing: "0.04em",
          color,
          opacity: 0.7 * labelIn,
          fontVariantNumeric: "tabular-nums"
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { color: accent }, children: "i → " }),
          k.toFixed(2),
          " · i mod ",
          n
        ]
      }
    ) : null
  ] });
}
export {
  StringArt,
  stringArtDefaults
};
