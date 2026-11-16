/*
 * Magnitude Push: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/magnitude-push
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:SchibstedGrotesk
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("SchibstedGrotesk", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/magnitude-push/index.tsx
import { useEffect, useId, useMemo, useRef, useState } from "react";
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
var schibsted = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var BEAM = ["#f4f7ff", "#8fb4ff", "#3d5bff", "#1a1660"];
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    ink: "#F4F3F0",
    muted: "#8E8D94",
    digit: (a) => `linear-gradient(180deg, ${BEAM[0]} 8%, ${BEAM[1]} 46%, ${a} 92%)`,
    ground: 0.55,
    grain: 0.05
  },
  light: {
    bg: "#F5F4F0",
    ink: "#111113",
    muted: "#6E6C67",
    digit: (a) => `linear-gradient(180deg, ${BEAM[3]} 6%, ${a} 58%, #7f9bff 98%)`,
    ground: 0.22,
    grain: 0.035
  }
};
var TRACK = -0.035;
var LABEL_TRACK = -0.012;
var FIT_W = 0.86;
var CAP_H = 0.7;
var RISE_AT = 2;
var RISE_LEN = 16;
var PUSH_AT = 30;
var PUSH_GAP = 15;
var CAM_LAG = 5;
var CAM_LEN = 16;
var LABEL_GAP = 4;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var FONT_PX = 400;
function measure(chars, suffix, label) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("magnitude-push: no 2d context");
  const fam = `"${schibsted.fontFamily}"`;
  ctx.font = `500 ${FONT_PX}px ${fam}`;
  const adv = chars.map((ch) => ctx.measureText(ch).width / FONT_PX + TRACK);
  const suf = suffix ? ctx.measureText(suffix).width / FONT_PX + TRACK * Array.from(suffix).length : 0;
  const digits = ctx.measureText("0123456789");
  const box = ctx.measureText("0");
  const asc = box.fontBoundingBoxAscent / FONT_PX;
  const desc = box.fontBoundingBoxDescent / FONT_PX;
  ctx.font = `400 ${FONT_PX}px ${fam}`;
  const lab = label ? ctx.measureText(label).width / FONT_PX + LABEL_TRACK * Array.from(label).length : 0;
  return {
    adv,
    suffix: suf,
    label: lab,
    inkTop: -digits.actualBoundingBoxAscent / FONT_PX,
    inkBot: digits.actualBoundingBoxDescent / FONT_PX,
    baseline: (1 - (asc + desc)) / 2 + asc
  };
}
function useMetrics(chars, suffix, label) {
  const [metrics, setMetrics] = useState(null);
  const [handle] = useState(() => delayRender("magnitude-push: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      schibsted.waitUntilDone(),
      document.fonts.load(`500 100px "${schibsted.fontFamily}"`),
      document.fonts.load(`400 100px "${schibsted.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setMetrics(measure(chars, suffix, label));
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [chars, suffix, label, handle]);
  return metrics;
}
function Grain({ opacity }) {
  const id = `mp${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      style: {
        position: "absolute",
        inset: 0,
        opacity,
        mixBlendMode: "overlay"
      },
      "aria-hidden": true,
      children: [
        /* @__PURE__ */ jsxs("filter", { id, children: [
          /* @__PURE__ */ jsx(
            "feTurbulence",
            {
              type: "fractalNoise",
              baseFrequency: "0.9",
              numOctaves: 2,
              seed: 11
            }
          ),
          /* @__PURE__ */ jsx("feColorMatrix", { type: "saturate", values: "0" })
        ] }),
        /* @__PURE__ */ jsx("rect", { width: "100%", height: "100%", filter: `url(#${id})` })
      ]
    }
  );
}
function MagnitudePush({
  value = "1000",
  suffix = "×",
  label = "fewer keyframes to set by hand",
  accent = "#3B5BFD",
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const bg = background ?? c.bg;
  const clear = bg === "transparent";
  const chars = useMemo(() => Array.from(value), [value]);
  const m = useMetrics(chars, suffix, label);
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: bg } });
  }
  const pushes = chars.length - 1;
  const inkH = m.inkBot - m.inkTop;
  const sufGap = suffix ? 0.02 : 0;
  const widthAt = (k) => m.adv.slice(0, k + 1).reduce((s, a) => s + a, 0) + sufGap + m.suffix - (suffix ? 0 : TRACK);
  const maxF = H * CAP_H / inkH;
  const fitAt = (k) => Math.min(maxF, W * FIT_W / widthAt(k));
  const open = chars.map(
    (_, i) => i === 0 ? 1 : spring({
      frame: t - (PUSH_AT + (i - 1) * PUSH_GAP),
      fps,
      config: { damping: 15, stiffness: 120, mass: 0.9 }
    })
  );
  let F = fitAt(0);
  for (let i = 1; i <= pushes; i++) {
    const at = PUSH_AT + (i - 1) * PUSH_GAP + CAM_LAG;
    const k = interpolate(t, [at, at + CAM_LEN], [0, 1], {
      ...CLAMP,
      easing: EASE_IN_OUT
    });
    F = F + (fitAt(i) - F) * k;
  }
  const endAt = PUSH_AT + Math.max(0, pushes - 1) * PUSH_GAP;
  const labelAt = endAt + (pushes > 0 ? 18 : 6);
  const rest = fitAt(pushes);
  const labelSize = Math.min(
    Math.max(rest * 0.2, H * 0.05),
    H * 0.076,
    W * 0.86 / Math.max(0.1, m.label)
  );
  const labelGap = Math.max(rest * 0.16, H * 0.045);
  const blockH = inkH * rest + (label ? labelGap + labelSize * 1.2 : 0);
  const settle = interpolate(t, [labelAt - 6, labelAt + 18], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const midY = H / 2 + (label ? (-blockH / 2 + inkH * rest / 2) * settle : 0);
  const baseY = midY - (m.inkTop + m.inkBot) / 2 * F;
  const totalW = chars.reduce((s, _, i) => s + m.adv[i] * open[i], 0) + sufGap + m.suffix - (suffix ? 0 : TRACK);
  let x = W / 2 - totalW * F / 2;
  const lineTop = baseY - m.baseline * F;
  const maskTop = baseY + m.inkTop * F - F * 0.08;
  const maskBot = baseY + m.inkBot * F + F * 0.06;
  const maskH = maskBot - maskTop;
  const rise = (at) => interpolate(t, [at, at + RISE_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const glyphBase = {
    position: "absolute",
    top: lineTop - maskTop,
    fontFamily: schibsted.fontFamily,
    fontWeight: 500,
    fontSize: F,
    lineHeight: `${F}px`,
    letterSpacing: `${TRACK}em`,
    whiteSpace: "pre"
  };
  const nodes = chars.map((ch, i) => {
    const gx = x;
    const w = m.adv[i] * open[i] * F;
    x += w;
    if (i === 0) {
      const p2 = rise(RISE_AT);
      return /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            ...glyphBase,
            left: gx,
            color: c.ink,
            transform: `translateY(${((1 - p2) * maskH * 1.05).toFixed(2)}px)`
          },
          children: ch
        },
        `g-${i}`
      );
    }
    const at = PUSH_AT + (i - 1) * PUSH_GAP;
    const p = rise(at + 3);
    const slot = Math.max(0, w);
    if (slot < 1) return null;
    return /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: gx,
          top: 0,
          width: slot,
          height: maskH,
          overflow: "hidden"
        },
        children: /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              ...glyphBase,
              left: (slot - m.adv[i] * F) / 2,
              backgroundImage: c.digit(accent),
              backgroundSize: `100% ${maskH}px`,
              backgroundPosition: `0 ${-(lineTop - maskTop)}px`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              transform: `translateY(${((1 - p) * maskH * 1.1).toFixed(2)}px)`
            },
            children: ch
          }
        )
      },
      `g-${i}`
    );
  });
  const sufP = rise(RISE_AT + 3);
  const sufNode = suffix ? /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        ...glyphBase,
        left: x + sufGap * F,
        color: c.ink,
        transform: `translateY(${((1 - sufP) * maskH * 1.05).toFixed(2)}px)`
      },
      children: suffix
    },
    "suffix"
  ) : null;
  const lit = pushes > 0 ? open.slice(1).reduce((s, o) => s + o, 0) / pushes : 1;
  const glow = c.ground * (0.25 + 0.75 * Math.min(1, lit));
  const drift = Math.sin(t / 40) * 3;
  const ground = `radial-gradient(${70 + 18 * lit}% ${46 + 22 * lit}% at ${50 + drift}% 112%, color-mix(in oklab, ${accent} 70%, ${BEAM[1]}) 0%, color-mix(in oklab, ${BEAM[2]} 55%, transparent) 38%, transparent 72%)`;
  const words = label.split(" ");
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: bg, overflow: "hidden" }, children: [
    clear ? null : /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          backgroundImage: ground,
          opacity: glow
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: maskTop,
          height: maskH,
          overflow: "visible"
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              width: W,
              height: maskH,
              overflow: "hidden"
            },
            children: [
              nodes,
              sufNode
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
          left: 0,
          width: W,
          top: midY + inkH * rest / 2 + labelGap,
          display: "flex",
          justifyContent: "center",
          fontFamily: schibsted.fontFamily,
          fontWeight: 400,
          fontSize: labelSize,
          lineHeight: 1.2,
          letterSpacing: `${LABEL_TRACK}em`,
          color: c.ink,
          whiteSpace: "pre"
        },
        children: words.map((w, k) => {
          const p = interpolate(
            t,
            [labelAt + k * LABEL_GAP, labelAt + k * LABEL_GAP + 16],
            [0, 1],
            { ...CLAMP, easing: EASE_OUT }
          );
          return /* @__PURE__ */ jsxs(
            "span",
            {
              style: {
                display: "inline-block",
                opacity: p,
                transform: `translateY(${((1 - p) * labelSize * 0.7).toFixed(2)}px)`
              },
              children: [
                w,
                k < words.length - 1 ? " " : ""
              ]
            },
            `${w}-${k}`
          );
        })
      }
    ) : null,
    clear ? null : /* @__PURE__ */ jsx(Grain, { opacity: c.grain })
  ] });
}
export {
  MagnitudePush
};
