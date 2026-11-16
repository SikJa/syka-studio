/*
 * Beat Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/beat-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (InterTight -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:InterTight
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("InterTight", estilo, opciones);
var loadVariableFont = loadFont;
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/beat-count/index.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var inter = loadVariableFont("normal", { subsets: ["latin"] });
var THEMES = {
  dark: {
    bg: "#1C1C1E",
    ink: "#E9E9E6",
    accent: "#6D5BFF"
  },
  light: {
    bg: "#E9E9E6",
    ink: "#0B0B0C",
    accent: "#6D5BFF"
  }
};
var WGHT = { rest: 200, duck: 500 };
var TRACK = { rest: -0.045, duck: -0.01 };
var DUCK = 0.2;
var LAST_DUCK = 0.3;
var FIRST_BEAT = 12;
var ENTER_LEN = 10;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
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
function measure(text) {
  const ctx = document.createElement("canvas").getContext("2d");
  let rest = 0.55 * text.length;
  let duck = 0.62 * text.length;
  let figTop = 0.72;
  let baseline = 0.8;
  if (ctx) {
    ctx.font = `${WGHT.rest} 200px "${inter.fontFamily}"`;
    ctx.letterSpacing = `${TRACK.rest * 200}px`;
    rest = ctx.measureText(text).width / 200;
    ctx.font = `${WGHT.duck} 200px "${inter.fontFamily}"`;
    ctx.letterSpacing = `${TRACK.duck * 200}px`;
    duck = ctx.measureText(text).width / 200;
    const fm = ctx.measureText("0");
    const asc = fm.fontBoundingBoxAscent / 200;
    const desc = fm.fontBoundingBoxDescent / 200;
    baseline = (1 - (asc + desc)) / 2 + asc;
    figTop = fm.actualBoundingBoxAscent / 200;
  }
  return { rest, duck, figTop, baseline };
}
function useMetrics(text) {
  const [state, setState] = useState(null);
  const [handle] = useState(() => delayRender("beat-count: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      inter.waitUntilDone(),
      document.fonts.load(`${WGHT.rest} 100px "${inter.fontFamily}"`),
      document.fonts.load(`${WGHT.duck} 100px "${inter.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setState({ key: text, m: measure(text) });
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [text, handle]);
  return state && state.key === text ? state.m : null;
}
function envelope(since, release) {
  if (since < 0) return 0;
  const attack = Math.min(1, (since + 1) / 2);
  return attack * Math.exp(-Math.max(0, since - 1) / release);
}
function BeatCount({
  value = 64,
  from = 0,
  beats = 8,
  bpm = 120,
  decimals = 0,
  prefix = "",
  suffix = "",
  label = "cuts, each one landing on the kick",
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const spot = accent ?? c.accent;
  const finalText = useMemo(
    () => `${prefix}${format(value, decimals)}${suffix}`,
    [prefix, value, decimals, suffix]
  );
  const m = useMetrics(finalText);
  const transparent = background === "transparent";
  const stage = transparent ? "transparent" : background ?? c.bg;
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: stage } });
  }
  const portrait = H > W * 1.1;
  const s = portrait ? W / 1080 : Math.min(W / 1280, H / 720);
  const n = Math.max(1, Math.round(beats));
  const beatLen = fps * 60 / Math.max(30, bpm);
  const lastBeat = FIRST_BEAT + (n - 1) * beatLen;
  const k = t < FIRST_BEAT ? -1 : Math.min(n - 1, Math.floor((t - FIRST_BEAT) / beatLen));
  const beatT = FIRST_BEAT + Math.max(0, k) * beatLen;
  const isLast = k === n - 1;
  const shown = k < 0 ? from : from + (value - from) * (k + 1) / n;
  const text = `${prefix}${format(
    Math.round(shown * 10 ** decimals) / 10 ** decimals,
    decimals
  )}${suffix}`;
  const release = Math.max(2, beatLen * 0.26);
  let d = k < 0 ? 0 : envelope(t - beatT, release) * DUCK;
  if (isLast) {
    const since = t - lastBeat;
    const back = spring({
      frame: since - 2,
      fps,
      config: { damping: 9, stiffness: 120, mass: 0.8 }
    });
    const attack = Math.min(1, (since + 1) / 2);
    d = LAST_DUCK * (since < 2 ? attack : 1 - back);
  }
  const duck = Math.max(0, Math.min(1, d / LAST_DUCK));
  const sy = 1 - d;
  const wght = WGHT.rest + (WGHT.duck - WGHT.rest) * duck;
  const track = TRACK.rest + (TRACK.duck - TRACK.rest) * duck;
  const margin = portrait ? W * 0.08 : W * 0.065;
  const F = Math.min(
    W * (portrait ? 0.84 : 0.66) / Math.max(0.1, m.duck),
    H * (portrait ? 0.3 : 0.66) / Math.max(0.1, m.figTop)
  );
  const baseY = H - margin;
  const boxTop = baseY - m.baseline * F;
  const labelFs = (portrait ? 50 : 32) * s;
  const enter = interpolate(t, [0, ENTER_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const labelP = interpolate(
    t,
    [FIRST_BEAT + beatLen, FIRST_BEAT + beatLen + 16],
    [0, 1],
    {
      ...CLAMP,
      easing: EASE_OUT
    }
  );
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: stage, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          right: margin - F * 0.02,
          top: boxTop,
          height: F,
          lineHeight: `${F}px`,
          whiteSpace: "pre",
          fontFamily: inter.fontFamily,
          fontSize: F,
          fontVariationSettings: `"wght" ${wght.toFixed(1)}`,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: `${track.toFixed(4)}em`,
          color: c.ink,
          opacity: enter,
          transformOrigin: `100% ${(m.baseline * F).toFixed(1)}px`,
          transform: `translateY(${((1 - enter) * F * 0.08).toFixed(2)}px) scaleY(${sy.toFixed(4)})`
        },
        children: text
      }
    ),
    label ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: margin,
          top: margin,
          width: W * (portrait ? 0.7 : 0.34),
          fontFamily: inter.fontFamily,
          fontVariationSettings: `"wght" 400`,
          fontSize: labelFs,
          lineHeight: 1.2,
          letterSpacing: "-0.015em",
          textWrap: "balance",
          color: spot,
          opacity: labelP,
          transform: `translateY(${((1 - labelP) * labelFs * 0.5).toFixed(2)}px)`
        },
        children: label
      }
    ) : null
  ] });
}
export {
  BeatCount
};
