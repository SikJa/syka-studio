/*
 * Slim Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/slim-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Anton -> Archivo Black) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Anton
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Anton", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/slim-count/index.tsx
import { useEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var anton = loadFont("normal", { weights: ["400"], subsets: ["latin"] });
var THEMES = {
  dark: {
    bg: "#1B2A6B",
    ink: "#F3E9D2"
  },
  light: {
    bg: "#F3E9D2",
    ink: "#1B2A6B"
  }
};
var RISE_LEN = 16;
var LABEL_AT = 6;
var COUNT_AT = 24;
var COUNT_END = 84;
var WAVE_POINTS = 48;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_COUNT = Easing.bezier(0.42, 0, 0.12, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function format(v, decimals) {
  return v.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}
function measure() {
  let baseline = 0.8;
  let cap = 0.72;
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.font = `400 200px "${anton.fontFamily}"`;
    const fm = ctx.measureText("0123456789");
    const asc = fm.fontBoundingBoxAscent / 200;
    const desc = fm.fontBoundingBoxDescent / 200;
    baseline = (1 - (asc + desc)) / 2 + asc;
    cap = fm.actualBoundingBoxAscent / 200;
  }
  return { baseline, cap };
}
function useMetrics() {
  const [m, setM] = useState(null);
  const [handle] = useState(() => delayRender("slim-count: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      anton.waitUntilDone(),
      document.fonts.load(`400 100px "${anton.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setM(measure());
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [handle]);
  return m;
}
function digitCount(v, decimals) {
  return Array.from(format(v, decimals)).length;
}
function SlimCount({
  value = 0,
  from = 100,
  decimals = 0,
  prefix = "",
  suffix = "",
  label = "Keyframes left to set by hand",
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const fill = accent ?? c.ink;
  const m = useMetrics();
  const transparent = background === "transparent";
  const stage = transparent ? "transparent" : background ?? c.bg;
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: stage } });
  }
  const progress = (f) => interpolate(f, [COUNT_AT, COUNT_END], [0, 1], {
    ...CLAMP,
    easing: EASE_COUNT
  });
  const k = progress(t);
  const v = from + (value - from) * k;
  const q = 10 ** decimals;
  const text = `${prefix}${format(Math.round(v * q) / q, decimals)}${suffix}`;
  const portrait = H > W * 1.1;
  const M = Math.min(W, H) * (portrait ? 0.08 : 0.075);
  const chars = Math.max(digitCount(from, decimals), digitCount(value, decimals)) + Array.from(prefix + suffix).length;
  const F = Math.min(
    H * (portrait ? 0.4 : 0.74) / m.cap,
    W * (portrait ? 0.84 : 0.58) / Math.max(0.5, chars * 0.47)
  );
  const capPx = m.cap * F;
  const baseY = portrait ? H - M * 2.2 : H / 2 + capPx / 2 + H * 0.04;
  const boxTop = baseY - m.baseline * F;
  const baseLocal = m.baseline * F;
  const level = 1 - k;
  const surge = Math.abs(progress(t + 1) - progress(t - 1)) * 20;
  const amp = capPx * (6e-3 + Math.min(0.03, surge * 0.02));
  const phase = t / 30 * Math.PI * 2 * 0.7;
  const levelY = baseLocal - (capPx + capPx * 0.06) * level + (level >= 0.999 ? -amp * 3 : 0);
  const pts = [];
  for (let i = 0; i <= WAVE_POINTS; i++) {
    const u = i / WAVE_POINTS;
    const y = levelY + amp * Math.sin(u * Math.PI * 2 * 2.2 + phase);
    pts.push(`${(u * 100).toFixed(2)}% ${y.toFixed(2)}px`);
  }
  const clip = level <= 5e-4 ? "inset(100% 0 0 0)" : `polygon(${pts.join(", ")}, 100% 100%, 0% 100%)`;
  const rise = interpolate(t, [0, RISE_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const strokeW = Math.max(2, F * 0.011);
  const labelSize = portrait ? W * 0.1 : H * 0.094;
  const words = label ? label.split(" ") : [];
  const numberStyle = {
    position: "absolute",
    right: 0,
    top: 0,
    height: F,
    lineHeight: `${F}px`,
    whiteSpace: "pre",
    fontFamily: anton.fontFamily,
    fontWeight: 400,
    fontSize: F,
    letterSpacing: "0.005em",
    fontVariantNumeric: "tabular-nums"
  };
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: stage, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: baseY - capPx - F * 0.1,
          height: capPx + F * 0.16,
          overflow: "hidden"
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              right: M,
              left: 0,
              top: boxTop - (baseY - capPx - F * 0.1),
              height: F,
              transform: `translateY(${((1 - rise) * capPx * 1.15).toFixed(2)}px)`
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...numberStyle,
                    color: fill,
                    clipPath: clip
                  },
                  children: text
                }
              ),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...numberStyle,
                    color: "transparent",
                    WebkitTextStroke: `${strokeW.toFixed(2)}px ${c.ink}`
                  },
                  children: text
                }
              )
            ]
          }
        )
      }
    ),
    label ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: M,
          top: M,
          width: portrait ? W - M * 2 : W * 0.34,
          fontFamily: anton.fontFamily,
          fontWeight: 400,
          fontSize: labelSize,
          lineHeight: 1.02,
          letterSpacing: "0.005em",
          color: c.ink
        },
        children: words.map((w, i) => {
          const p = interpolate(
            t,
            [LABEL_AT + i * 3, LABEL_AT + i * 3 + 16],
            [0, 1],
            { ...CLAMP, easing: EASE_OUT }
          );
          return /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  display: "inline-block",
                  opacity: p,
                  transform: `translateY(${((1 - p) * labelSize * 0.5).toFixed(2)}px)`
                },
                children: w
              }
            ),
            i < words.length - 1 ? " " : ""
          ] }, `${w}-${i}`);
        })
      }
    ) : null
  ] });
}
export {
  SlimCount
};
