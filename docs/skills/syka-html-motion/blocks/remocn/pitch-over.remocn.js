/*
 * Pitch Over: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pitch-over
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Space Grotesk, SpaceMono -> Geist Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:SpaceGrotesk
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("SpaceGrotesk", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:SpaceMono
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("SpaceMono", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/pitch-over/index.tsx
import { useEffect, useMemo, useRef, useState } from "react";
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
var grotesk = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var mono = loadFont2("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var THEMES = {
  dark: { bg: "#000000", ink: "#FFFFFF", dim: "rgba(255,255,255,0.28)" },
  light: { bg: "#FFFFFF", ink: "#000000", dim: "rgba(0,0,0,0.26)" }
};
var TRACK = -0.03;
var PROBE_PX = 200;
var ENTER_END = 10;
var COUNT_END = 46;
var PITCH_AT = 42;
var PITCH_LEN = 34;
var LABEL_AT = 70;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_COUNT = Easing.bezier(0.25, 0.6, 0.25, 1);
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_TURN = Easing.bezier(0.6, 0, 0.28, 1.06);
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
function measure(prefix, suffix, label) {
  const probe = document.createElement("span");
  Object.assign(probe.style, {
    position: "absolute",
    left: "-99999px",
    top: "0",
    visibility: "hidden",
    whiteSpace: "pre",
    fontFamily: `"${grotesk.fontFamily}"`,
    fontWeight: "400",
    fontSize: `${PROBE_PX}px`,
    lineHeight: "1",
    fontVariantNumeric: "tabular-nums",
    letterSpacing: `${TRACK}em`
  });
  document.body.appendChild(probe);
  const w = (s) => {
    if (!s) return 0;
    probe.textContent = s;
    return probe.getBoundingClientRect().width / PROBE_PX;
  };
  const digit = w("0000000000") / 10;
  const comma = w(",");
  const dot = w(".");
  const pre = w(prefix);
  const suf = w(suffix);
  probe.remove();
  let cap = 0.7;
  let base = 0.8;
  let labelW = 0;
  const ctx = document.createElement("canvas").getContext("2d");
  if (ctx) {
    ctx.font = `400 ${PROBE_PX}px "${grotesk.fontFamily}"`;
    const m = ctx.measureText("0");
    const asc = m.fontBoundingBoxAscent / PROBE_PX;
    const desc = m.fontBoundingBoxDescent / PROBE_PX;
    cap = m.actualBoundingBoxAscent / PROBE_PX;
    base = (1 - (asc + desc)) / 2 + asc;
    ctx.font = `400 ${PROBE_PX}px "${mono.fontFamily}"`;
    labelW = label ? ctx.measureText(label).width / PROBE_PX : 0;
  }
  return {
    digit,
    comma,
    dot,
    prefix: pre,
    suffix: suf,
    cap,
    base,
    label: labelW
  };
}
function useMetrics(prefix, suffix, label) {
  const key = [prefix, suffix, label].join("");
  const [state, setState] = useState(null);
  const [handle] = useState(() => delayRender("pitch-over: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    const [p, s, l] = key.split("");
    Promise.all([
      grotesk.waitUntilDone(),
      mono.waitUntilDone(),
      document.fonts.load(`400 100px "${grotesk.fontFamily}"`),
      document.fonts.load(`400 100px "${mono.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setState({ key, m: measure(p, s, l) });
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [key, handle]);
  return state && state.key === key ? state.m : null;
}
function PitchOver({
  value = 7200,
  from = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  label = "Frames rendered, T+04:00",
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const mark = accent ?? c.ink;
  const m = useMetrics(prefix, suffix, label);
  const finalText = useMemo(
    () => `${prefix}${format(value, decimals)}${suffix}`,
    [prefix, value, decimals, suffix]
  );
  const transparent = background === "transparent";
  const stage = transparent ? "transparent" : background ?? c.bg;
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: stage } });
  }
  const widthOf = (text2) => {
    let w = m.prefix + m.suffix;
    const body = text2.slice(prefix.length, text2.length - suffix.length);
    for (const ch of body) {
      if (ch === ",") w += m.comma;
      else if (ch === ".") w += m.dot;
      else w += m.digit;
    }
    return w;
  };
  const portrait = H > W * 1.1;
  const minDim = Math.min(W, H);
  const marginX = W * (portrait ? 0.08 : 0.07);
  const marginY = H * (portrait ? 0.08 : 0.11);
  const finalEm = widthOf(finalText);
  const F = Math.min(
    W * (portrait ? 0.84 : 0.62) / finalEm,
    H * (portrait ? 0.16 : 0.36) / m.cap
  );
  const rulerLen = Math.max(finalEm * F, W * (portrait ? 0.84 : 0.5));
  const capH = m.cap * F;
  const gap = F * 0.14;
  const tickMajor = Math.max(10, F * 0.07);
  const tickMinor = tickMajor * 0.45;
  const labelFs = Math.max(minDim * 0.026, Math.min(minDim * 0.036, F * 0.1));
  const labelTop = gap + tickMajor + labelFs * 0.9;
  const below = labelTop + labelFs * 1.3;
  const stroke = Math.max(1, minDim * 18e-4);
  const kV = Math.min(
    portrait ? 1.5 : 1,
    (H - marginY * 2) / rulerLen,
    W * (portrait ? 0.62 : 0.4) / (capH + below)
  );
  const enter = interpolate(t, [0, ENTER_END], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const g = interpolate(t, [0, COUNT_END], [0, 1], {
    ...CLAMP,
    easing: EASE_COUNT
  });
  const count = from + (value - from) * g;
  const text = `${prefix}${format(
    Math.round(count * 10 ** decimals) / 10 ** decimals,
    decimals
  )}${suffix}`;
  const move = interpolate(t, [PITCH_AT, PITCH_AT + PITCH_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const turn = interpolate(t, [PITCH_AT, PITCH_AT + PITCH_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_TURN
  });
  const angle = -90 * (1 - turn);
  const k = kV + (1 - kV) * move;
  const vx = marginX + capH * kV;
  const vy = H - marginY;
  const hx = marginX;
  const hy = H - marginY - below;
  const px = vx + (hx - vx) * move;
  const py = vy + (hy - vy) * move + (1 - enter) * H * 0.05;
  const majors = 10;
  const minors = 50;
  const reach = g * rulerLen;
  const ticks = [];
  for (let i = 0; i <= minors; i++) {
    ticks.push({
      x: i / minors * rulerLen,
      major: i % (minors / majors) === 0
    });
  }
  const labelP = interpolate(t, [LABEL_AT, LABEL_AT + 16], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const notch = tickMajor * 0.9;
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: stage, overflow: "hidden" }, children: /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        left: px,
        top: py,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `rotate(${angle.toFixed(3)}deg) scale(${k.toFixed(4)})`,
        opacity: enter
      },
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: -m.base * F,
              height: F,
              lineHeight: `${F}px`,
              whiteSpace: "pre",
              fontFamily: grotesk.fontFamily,
              fontWeight: 400,
              fontSize: F,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: `${TRACK}em`,
              color: c.ink
            },
            children: text
          }
        ),
        /* @__PURE__ */ jsxs(
          "svg",
          {
            width: rulerLen + notch * 2,
            height: below,
            viewBox: `${-notch} 0 ${rulerLen + notch * 2} ${below}`,
            style: {
              position: "absolute",
              left: -notch,
              top: 0,
              overflow: "visible"
            },
            "aria-hidden": true,
            children: [
              /* @__PURE__ */ jsx(
                "line",
                {
                  x1: 0,
                  x2: rulerLen,
                  y1: gap,
                  y2: gap,
                  stroke: c.dim,
                  strokeWidth: stroke
                }
              ),
              /* @__PURE__ */ jsx(
                "line",
                {
                  x1: 0,
                  x2: reach,
                  y1: gap,
                  y2: gap,
                  stroke: c.ink,
                  strokeWidth: stroke
                }
              ),
              ticks.map((tk) => /* @__PURE__ */ jsx(
                "line",
                {
                  x1: tk.x,
                  x2: tk.x,
                  y1: gap,
                  y2: gap + (tk.major ? tickMajor : tickMinor),
                  stroke: tk.x <= reach + 0.5 ? c.ink : c.dim,
                  strokeWidth: stroke
                },
                tk.x
              )),
              /* @__PURE__ */ jsx(
                "path",
                {
                  d: `M${reach.toFixed(2)} ${gap.toFixed(2)} l${(-notch / 2).toFixed(2)} ${(-notch * 0.8).toFixed(2)} h${notch.toFixed(2)} Z`,
                  fill: mark
                }
              )
            ]
          }
        ),
        label ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: labelTop,
              whiteSpace: "pre",
              fontFamily: mono.fontFamily,
              fontWeight: 400,
              fontSize: labelFs,
              lineHeight: 1,
              color: c.ink,
              opacity: labelP
            },
            children: label
          }
        ) : null
      ]
    }
  ) });
}
export {
  PitchOver
};
