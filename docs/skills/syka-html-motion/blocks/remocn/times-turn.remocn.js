/*
 * Times Turn: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/times-turn
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (FamiljenGrotesk -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:FamiljenGrotesk
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("FamiljenGrotesk", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/times-turn/index.tsx
import { useEffect, useId, useRef, useState } from "react";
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
var familjen = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var ORANGE = "#FF4F00";
var THEMES = {
  dark: { field: "#1E1E1E", ink: "#FFE7D6", inkOnAccent: "#1E1E1E" },
  light: { field: "#FFE7D6", ink: "#1E1E1E", inkOnAccent: "#1E1E1E" }
};
var TRACK = -0.03;
var ARM = 0.56;
var STROKE = 0.085;
var CROSS_K = 0.86;
var GAP = 0.03;
var RISE_AT = 0;
var RISE_LEN = 16;
var TURN_AT = 30;
var PCT_AT = 32;
var SWELL_AT = 38;
var SWELL_END = 74;
var LABEL_AT = 64;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function measure(value, unit) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("times-turn: no 2d context");
  const fam = `"${familjen.fontFamily}"`;
  ctx.font = `500 100px ${fam}`;
  const n = Array.from(value).length;
  const digits = ctx.measureText(value).width / 100 + TRACK * n;
  const unitW = unit ? ctx.measureText(unit).width / 100 + TRACK * Array.from(unit).length : 0;
  const fm = ctx.measureText("0123456789");
  const figH = fm.actualBoundingBoxAscent / 100;
  const asc = fm.fontBoundingBoxAscent / 100;
  const desc = fm.fontBoundingBoxDescent / 100;
  const baseOff = (1 - (asc + desc)) / 2 + asc;
  return { digits, unit: unitW, figH, baseOff };
}
function useMetrics(value, unit) {
  const key = `${value}${unit}`;
  const [state, setState] = useState(null);
  const [handle] = useState(() => delayRender("times-turn: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    const [v, u] = key.split("");
    Promise.all([
      familjen.waitUntilDone(),
      document.fonts.load(`500 100px "${familjen.fontFamily}"`),
      document.fonts.load(`400 100px "${familjen.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setState({ key, m: measure(v, u) });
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
function TimesTurn({
  value = "3",
  before = "%",
  label = "more launch cuts from the same storyboard",
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const gid = `tt${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const m = useMetrics(value, before);
  const transparent = background === "transparent";
  const hot = accent ?? ORANGE;
  const field = transparent ? c.field : background ?? c.field;
  if (!m) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          background: transparent ? "transparent" : field
        }
      }
    );
  }
  const portrait = H > W * 1.1;
  const s = portrait ? W / 1080 : Math.min(W / 1280, H / 720);
  const pad = Math.min(W, H) * 0.075;
  const signBox = portrait ? { x: 0, y: 0, w: W, h: H * 0.4 } : { x: 0, y: 0, w: W * 0.4, h: H };
  const numBox = portrait ? { x: 0, y: signBox.h, w: W, h: H - signBox.h } : { x: signBox.w, y: 0, w: W - signBox.w, h: H };
  const turn = spring({
    frame: t - TURN_AT,
    fps,
    config: { damping: 11, stiffness: 120, mass: 0.9 }
  });
  const turnPrev = spring({
    frame: t - TURN_AT - 1,
    fps,
    config: { damping: 11, stiffness: 120, mass: 0.9 }
  });
  const angle = 45 * turn;
  const armK = 1 + (CROSS_K - 1) * Math.min(1, turn);
  const lean = Math.max(-9, Math.min(9, (turn - turnPrev) * 60));
  const pctOut = interpolate(t, [PCT_AT, PCT_AT + 14], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const swell = interpolate(t, [SWELL_AT, SWELL_END], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const fill = interpolate(t, [SWELL_AT + 4, SWELL_END - 4], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const labelFs = (portrait ? 48 : 34) * s;
  const labelLines = portrait ? 2 : 3;
  const labelRoom = label ? labelFs * (1.25 * labelLines + 0.9) : 0;
  const innerW = numBox.w - pad * 2;
  const F1 = Math.min(
    innerW / Math.max(0.01, m.digits),
    (numBox.h - pad * 2 - labelRoom) / m.figH,
    signBox.w * 0.62 / ARM,
    signBox.h * 0.62 / ARM
  );
  const F0 = Math.min(F1 * 0.34, innerW / (m.digits + GAP + m.unit));
  const F = F0 + (F1 - F0) * swell;
  const base1 = numBox.y + pad + m.figH * F1;
  const base0 = numBox.y + numBox.h / 2 + m.figH * F0 / 2;
  const baseY = base0 + (base1 - base0) * swell;
  const digitsLeft = numBox.x + pad;
  const lineTop = baseY - m.baseOff * F;
  const rise = (k) => interpolate(t, [RISE_AT + k * 2, RISE_AT + k * 2 + RISE_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const signCx = signBox.x + signBox.w / 2;
  const signCy = portrait ? signBox.y + signBox.h / 2 : baseY - m.figH * F * 0.5;
  const arm = ARM * F * armK;
  const stroke = STROKE * F;
  const signRise = rise(0);
  const signDy = (1 - signRise) * F * 0.9;
  const digitsRise = rise(1);
  const unitRise = rise(2);
  const maskTop = baseY - m.figH * F - F * 0.12;
  const maskH = m.figH * F + F * 0.16;
  const quietInk = `color-mix(in srgb, ${c.ink} 42%, ${field})`;
  const quietSign = `color-mix(in srgb, ${c.inkOnAccent} 45%, ${hot})`;
  const signInk = transparent ? c.ink : c.inkOnAccent;
  const labelWords = label ? label.split(" ") : [];
  const textStyle = {
    position: "absolute",
    fontFamily: familjen.fontFamily,
    fontWeight: 500,
    fontSize: F,
    lineHeight: `${F}px`,
    letterSpacing: `${TRACK}em`,
    whiteSpace: "pre"
  };
  const signClipTop = portrait ? signBox.y : maskTop;
  const signClipH = portrait ? signBox.h : maskH;
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        background: transparent ? "transparent" : field,
        overflow: "hidden"
      },
      children: [
        transparent ? null : /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: signBox.x,
              top: signBox.y,
              width: signBox.w,
              height: signBox.h,
              background: hot
            }
          }
        ),
        /* @__PURE__ */ jsxs(
          "svg",
          {
            width: W,
            height: H,
            style: { position: "absolute", inset: 0 },
            "aria-hidden": true,
            children: [
              /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", { id: `${gid}s`, children: /* @__PURE__ */ jsx(
                "rect",
                {
                  x: signBox.x,
                  y: signClipTop,
                  width: signBox.w,
                  height: signClipH
                }
              ) }) }),
              /* @__PURE__ */ jsx("g", { clipPath: `url(#${gid}s)`, children: /* @__PURE__ */ jsx(
                "g",
                {
                  transform: `translate(${signCx.toFixed(2)} ${(signCy + signDy).toFixed(2)}) rotate(${angle.toFixed(3)})`,
                  children: [quietSign, signInk].map((paint, k) => /* @__PURE__ */ jsxs("g", { opacity: k === 0 ? 1 - fill : fill, children: [
                    /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x: -arm / 2,
                        y: -stroke / 2,
                        width: arm,
                        height: stroke,
                        style: { fill: paint }
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "rect",
                      {
                        x: -stroke / 2,
                        y: -arm / 2,
                        width: stroke,
                        height: arm,
                        style: { fill: paint }
                      }
                    )
                  ] }, paint))
                }
              ) })
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: numBox.x,
              width: numBox.w,
              top: maskTop,
              height: maskH,
              overflow: "hidden"
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...textStyle,
                    left: digitsLeft - numBox.x,
                    top: lineTop - maskTop + (1 - digitsRise) * maskH,
                    transform: `skewX(${(-lean).toFixed(2)}deg)`,
                    transformOrigin: `0 ${(m.baseOff * F).toFixed(1)}px`
                  },
                  children: /* @__PURE__ */ jsxs("span", { style: { position: "relative", display: "inline-block" }, children: [
                    /* @__PURE__ */ jsx("span", { style: { color: quietInk, opacity: 1 - fill }, children: value }),
                    /* @__PURE__ */ jsx(
                      "span",
                      {
                        style: {
                          position: "absolute",
                          left: 0,
                          top: 0,
                          opacity: fill,
                          color: c.ink
                        },
                        children: value
                      }
                    )
                  ] })
                }
              ),
              before ? /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...textStyle,
                    left: digitsLeft - numBox.x + (m.digits + GAP) * F,
                    top: lineTop - maskTop + (1 - unitRise) * maskH + pctOut * maskH,
                    color: quietInk,
                    opacity: 1 - pctOut * pctOut,
                    transform: `skewX(${(-lean).toFixed(2)}deg)`,
                    transformOrigin: `0 ${(m.baseOff * F).toFixed(1)}px`
                  },
                  children: before
                }
              ) : null
            ]
          }
        ),
        label ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: digitsLeft,
              width: Math.min(innerW, labelFs * 14),
              bottom: H - numBox.y - numBox.h + pad - labelFs * 0.2,
              display: "flex",
              flexWrap: "wrap",
              columnGap: "0.26em",
              fontFamily: familjen.fontFamily,
              fontWeight: 400,
              fontSize: labelFs,
              lineHeight: 1.25,
              letterSpacing: "-0.01em",
              color: c.ink
            },
            children: labelWords.map((w, k) => {
              const p = interpolate(
                t,
                [LABEL_AT + k * 2, LABEL_AT + k * 2 + 16],
                [0, 1],
                { ...CLAMP, easing: EASE_OUT }
              );
              return /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    display: "inline-block",
                    opacity: p,
                    transform: `translateY(${((1 - p) * labelFs * 0.7).toFixed(2)}px)`
                  },
                  children: w
                },
                `${w}-${k}`
              );
            })
          }
        ) : null
      ]
    }
  );
}
export {
  TimesTurn
};
