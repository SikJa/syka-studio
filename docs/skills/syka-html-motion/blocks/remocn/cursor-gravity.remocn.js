/*
 * Cursor Gravity: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/cursor-gravity
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/cursor-gravity/index.tsx
import { Easing, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var cursorGravityLength = 151;
var DURATION = 180;
var finite = (value, fallback) => Number.isFinite(value) ? value : fallback;
var clamp = (value) => Math.max(0, Math.min(1, value));
var mix = (a, b, p) => a + (b - a) * p;
var progress = (frame, start, end) => clamp((frame - start) / (end - start));
var ease = Easing.bezier(0.65, 0, 0.35, 1);
var pullEase = Easing.bezier(0.12, 0.8, 0.22, 1);
function getCursorGravityDuration({
  speed = 1
} = {}) {
  const rate = Math.max(0, finite(speed, 1));
  return rate === 0 ? 1 : Math.max(1, Math.ceil(DURATION / rate));
}
function pullDistance(t, strength) {
  const keys = [
    [48, 0],
    [59, 116],
    [64, 116],
    [70, 116 - 30 * strength],
    [83, 292],
    [87, 292],
    [94, 292 - 42 * strength],
    [112, 772]
  ];
  if (t <= keys[0][0]) return 0;
  for (let i = 1; i < keys.length; i++) {
    const [start, a] = keys[i - 1];
    const [end, b] = keys[i];
    if (t <= end)
      return mix(a, b, (b > a ? pullEase : ease)(progress(t, start, end)));
  }
  return 772;
}
function getCursorGravityState(frame, {
  width = 1280,
  height = 720,
  tension = 1
} = {}) {
  const w = Math.max(1, finite(width, 1280));
  const h = Math.max(1, finite(height, 720));
  const unit = Math.min(w / 1280, h / 720);
  const t = Math.max(0, finite(frame, 0));
  const strength = Math.max(0, Math.min(1.5, finite(tension, 1)));
  const centerY = h * 0.5;
  const finalLeft = w / 2 - 150 * unit;
  const finalRight = w / 2 + 150 * unit;
  const edgeTip = w - 24 * unit;
  const distance = pullDistance(t, strength) / 772;
  const extraction = distance * (edgeTip - (finalLeft - 14 * unit));
  const releaseTime = progress(t, 94, 132);
  const springRelease = 1 - Math.exp(-7 * releaseTime) * (Math.cos(10 * releaseTime) + 0.7 * Math.sin(10 * releaseTime));
  const release = mix(springRelease, 1, ease(progress(t, 122, 132)));
  const front = mix(w + 12 * unit, finalLeft, distance);
  const right = mix(w + 312 * unit - distance * 70 * unit, finalRight, release);
  const buttonWidth = Math.max(220 * unit, right - front);
  const strain = clamp((buttonWidth / (300 * unit) - 1) / 1.3) * strength;
  const wobble = t < 112 ? 0 : Math.sin((t - 112) * 0.48) * Math.exp(-(t - 112) * 0.14) * 5 * unit * strength * (1 - progress(t, 132, 140));
  const y = centerY + wobble;
  const entry = ease(progress(t, 10, 39));
  const approach = ease(progress(t, 39, 48));
  const leave = ease(progress(t, 127, 151));
  const holdTip = mix(w * 0.28, edgeTip - 80 * unit, entry);
  const pullTip = edgeTip - extraction;
  const cursorX = t < 48 ? mix(holdTip, edgeTip, approach) : mix(pullTip, w * 0.25, leave);
  const cursorY = t < 39 ? mix(h + 110 * unit, centerY + 70 * unit, entry) : t < 48 ? mix(centerY + 70 * unit, centerY, approach) : mix(centerY, h + 110 * unit, leave);
  const cursorAngle = t < 48 ? mix(-32, 0, approach) : mix(0, 115, leave);
  const effortPulse = (start, peak, hold, end) => ease(progress(t, start, peak)) * (1 - ease(progress(t, hold, end)));
  const cursorEffort = strength * (0.8 * effortPulse(48, 58, 64, 70) + effortPulse(70, 81, 87, 94) + 1.15 * effortPulse(94, 100, 104, 118));
  return {
    frame: t,
    unit,
    front,
    right: front + buttonWidth,
    buttonWidth,
    centerY: y,
    strain,
    neckHeight: 88 * unit * (1 - 0.58 * strain),
    bodyHeight: 88 * unit * (1 - 0.17 * strain),
    cursorX,
    cursorY,
    cursorAngle,
    cursorEffort,
    attached: t >= 48 && t <= 121,
    tetherOpacity: progress(t, 46, 49) * (1 - progress(t, 115, 122))
  };
}
function getGravityCursorPath(effort) {
  const load = Math.max(0, Math.min(1.725, finite(effort, 0)));
  const shoulder = -62 - 30 * load;
  const rear = -70 - 40 * load;
  const halfHeight = 26 - 4 * load;
  return `M -5 -4 Q 3 0 -5 4
    C -24 ${11.333 - load * 3} ${shoulder + 19} ${halfHeight - 7.333} ${shoulder} ${halfHeight}
    Q ${rear} ${halfHeight + 4} ${rear} ${halfHeight - 6}
    C ${rear} 4 ${rear - 18 * load} 8 ${rear - 18 * load} 0
    C ${rear - 18 * load} -8 ${rear} -4 ${rear} ${-halfHeight + 6}
    Q ${rear} ${-halfHeight - 4} ${shoulder} ${-halfHeight}
    C ${shoulder + 19} ${-halfHeight + 7.333} -24 ${-11.333 + load * 3} -5 -4 Z`;
}
function getGravityButtonPath(state) {
  const { buttonWidth: w, neckHeight, bodyHeight, unit } = state;
  const a = neckHeight / 2;
  const b = bodyHeight / 2;
  const r = Math.min(25 * unit, a * 0.9);
  const backRadius = 25 * unit;
  return `M ${r} ${-a}
    C ${w * 0.35} ${-a} ${w * 0.35} ${-b} ${w - backRadius} ${-b}
    Q ${w} ${-b} ${w} ${-b + backRadius}
    L ${w} ${b - backRadius} Q ${w} ${b} ${w - backRadius} ${b}
    C ${w * 0.35} ${b} ${w * 0.35} ${a} ${r} ${a}
    Q 0 ${a} 0 ${a - r} L 0 ${-a + r} Q 0 ${-a} ${r} ${-a} Z`;
}
function CursorGravity({
  children,
  label = "Create something",
  tension = 1,
  cursorColor = "#fffaf0",
  color = "#fffaf0",
  textColor = "#32153c",
  backgroundColor = "#a800b7",
  speed = 1,
  className
}) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame * (30 / fps) * Math.max(0, finite(speed, 1));
  const state = getCursorGravityState(t, { width, height, tension });
  const { unit } = state;
  const contentUnit = unit * Math.min(1, state.buttonWidth / (300 * unit));
  const contentX = state.front + state.buttonWidth - 150 * contentUnit;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className,
      style: {
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        backgroundColor,
        fontFamily: "Arial, sans-serif"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "svg",
          {
            width,
            height,
            viewBox: `0 0 ${width} ${height}`,
            "aria-hidden": "true",
            style: { position: "absolute", inset: 0 },
            children: [
              /* @__PURE__ */ jsx(
                "path",
                {
                  d: getGravityButtonPath(state),
                  transform: `translate(${state.front} ${state.centerY})`,
                  fill: color
                }
              ),
              /* @__PURE__ */ jsx(
                "path",
                {
                  d: `M ${state.cursorX + 2 * unit} ${state.cursorY} Q ${mix(state.cursorX, state.front, 0.5)} ${state.centerY} ${state.front + 2 * unit} ${state.centerY}`,
                  fill: "none",
                  stroke: cursorColor,
                  strokeWidth: 2 * unit,
                  strokeLinecap: "round",
                  opacity: state.tetherOpacity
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
              top: 0,
              width: 300,
              height: 88,
              translate: `${contentX - 150 * contentUnit}px ${state.centerY - 44 * contentUnit}px`,
              scale: contentUnit,
              transformOrigin: "top left",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
              color: textColor,
              fontWeight: 600,
              fontSize: 23
            },
            children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    maxWidth: 220,
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis"
                  },
                  children: label
                }
              ),
              /* @__PURE__ */ jsx("svg", { width: "22", height: "22", viewBox: "0 0 24 24", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
                "path",
                {
                  d: "M5 12H19M13 6L19 12L13 18",
                  fill: "none",
                  stroke: "currentColor",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                  strokeLinejoin: "round"
                }
              ) })
            ] })
          }
        ),
        /* @__PURE__ */ jsx(
          "svg",
          {
            width: 190 * unit,
            height: 70 * unit,
            viewBox: "-180 -35 190 70",
            role: "img",
            "aria-label": "Rounded triangular cursor",
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              translate: `${state.cursorX - 180 * unit}px ${state.cursorY - 35 * unit}px`,
              transform: `rotate(${state.cursorAngle}deg)`,
              transformOrigin: `${180 * unit}px ${35 * unit}px`
            },
            children: /* @__PURE__ */ jsx("path", { d: getGravityCursorPath(state.cursorEffort), fill: cursorColor })
          }
        )
      ]
    }
  );
}
export {
  CursorGravity,
  cursorGravityLength,
  getCursorGravityDuration,
  getCursorGravityState,
  getGravityButtonPath,
  getGravityCursorPath
};
