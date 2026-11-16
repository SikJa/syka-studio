/*
 * Lean Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/lean-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:BricolageGrotesque
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("BricolageGrotesque", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/lean-count/index.tsx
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
var bricolage = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var THEMES = {
  dark: {
    bg: "#16130F",
    ink: "#F2EFE8",
    accent: "#E5342A",
    rule: "rgba(242,239,232,0.28)",
    grain: 0.05
  },
  light: {
    bg: "#F2EFE8",
    ink: "#111111",
    accent: "#E5342A",
    rule: "rgba(17,17,17,0.24)",
    grain: 0.035
  }
};
var TRACK = -0.04;
var RISE_AT = 0;
var RISE_LEN = 18;
var RISE_GAP = 3;
var FIRST_SURGE = 30;
var SURGE_GAP = 16;
var COUNT_LEN = 13;
var LABEL_AT = 6;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var SNAP = { damping: 11, stiffness: 230, mass: 0.6 };
function measure(chars) {
  const probe = document.createElement("span");
  Object.assign(probe.style, {
    position: "absolute",
    left: "-99999px",
    top: "0",
    visibility: "hidden",
    whiteSpace: "pre",
    fontFamily: `"${bricolage.fontFamily}"`,
    fontWeight: "500",
    fontSize: "100px",
    lineHeight: "1",
    fontFeatureSettings: '"tnum" 1'
  });
  document.body.appendChild(probe);
  const adv = {};
  for (const ch of chars) {
    probe.textContent = ch;
    adv[ch] = probe.getBoundingClientRect().width / 100 + TRACK;
  }
  probe.remove();
  const ctx = document.createElement("canvas").getContext("2d");
  let cap = 0.72;
  let baseline = 0.8;
  if (ctx) {
    ctx.font = `500 100px "${bricolage.fontFamily}"`;
    const fm = ctx.measureText("0123456789");
    cap = fm.actualBoundingBoxAscent / 100;
    const asc = fm.fontBoundingBoxAscent / 100;
    const desc = fm.fontBoundingBoxDescent / 100;
    baseline = (1 - (asc + desc)) / 2 + asc;
  }
  return { adv, cap, baseline };
}
function useMetrics(chars) {
  const key = chars.join("");
  const [state, setState] = useState(null);
  const [handle] = useState(() => delayRender("lean-count: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      bricolage.waitUntilDone(),
      document.fonts.load(`500 100px "${bricolage.fontFamily}"`),
      document.fonts.load(`400 100px "${bricolage.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setState({ key, m: measure(Array.from(key)) });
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
function Grain({ opacity }) {
  const id = `lc${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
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
              seed: 9,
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
function format(v, decimals) {
  return v.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}
function LeanCount({
  value = 3.2,
  from = 1,
  decimals = 1,
  prefix = "",
  suffix = "×",
  label = "Faster renders on the laptop you already own.",
  lean = 14,
  steps = 3,
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const spot = accent ?? c.accent;
  const n = Math.max(1, Math.round(steps));
  const chars = Array.from(
    new Set(
      Array.from(
        `${prefix}${suffix}0123456789.,${format(value, decimals)}${format(from, decimals)}`
      )
    )
  ).sort();
  const m = useMetrics(chars);
  const transparent = background === "transparent";
  const stage = transparent ? "transparent" : background ?? c.bg;
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: stage } });
  }
  const surgeAt = (k) => FIRST_SURGE + k * SURGE_GAP;
  let countK = 0;
  let slantK = 0;
  for (let k = 0; k < n; k++) {
    countK += interpolate(t, [surgeAt(k), surgeAt(k) + COUNT_LEN], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT
    });
    slantK += spring({ frame: t - surgeAt(k), fps, config: SNAP });
  }
  countK /= n;
  slantK /= n;
  const v = from + (value - from) * countK;
  const glyphs = Array.from(`${prefix}${format(v, decimals)}${suffix}`);
  const runOf = (s) => Array.from(s).reduce((a, ch) => a + (m.adv[ch] ?? 0.6), -TRACK);
  const widest = Math.max(
    runOf(`${prefix}${format(value, decimals)}${suffix}`),
    runOf(`${prefix}${format(from, decimals)}${suffix}`)
  );
  const slant = -lean + 2 * lean * slantK;
  const tan = Math.tan(Math.abs(lean) * Math.PI / 180);
  const portrait = H > W * 1.1;
  const M = Math.min(W, H) * (portrait ? 0.08 : 0.075);
  const labelSize = portrait ? W * 0.068 : H * 0.062;
  const labelW = portrait ? W - M * 2 : W * 0.4;
  const F = Math.min(
    H * (portrait ? 0.26 : 0.5) / m.cap,
    (W - M * 2) / (widest + tan * m.cap)
  );
  const capPx = m.cap * F;
  const baseY = H - M * (portrait ? 2.2 : 1.25);
  const right = W - M - tan * capPx;
  let x = 0;
  const slots = glyphs.map((ch, i) => {
    const gx = x;
    x += m.adv[ch] ?? 0.6;
    return { ch, i, gx };
  });
  const runW = (x - TRACK) * F;
  const left = right - runW;
  const suffixFrom = glyphs.length - Array.from(suffix).length;
  const ruleP = interpolate(t, [2, 30], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const labelWords = label ? label.split(" ") : [];
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: stage, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          top: baseY + Math.max(1.5, F * 0.012),
          width: W,
          height: Math.max(1.5, F * 8e-3),
          background: c.rule,
          transformOrigin: "100% 50%",
          transform: `scaleX(${ruleP.toFixed(4)})`
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left,
          top: baseY - m.baseline * F,
          width: runW + F,
          height: F * 1.3,
          transformOrigin: `0px ${(m.baseline * F).toFixed(2)}px`,
          transform: `skewX(${(-slant).toFixed(3)}deg)`
        },
        children: /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              clipPath: `inset(${(-F * 0.3).toFixed(1)}px ${-F}px ${((1.3 - m.baseline - 0.02) * F).toFixed(1)}px ${-F}px)`
            },
            children: slots.map(({ ch, i, gx }) => {
              const p = interpolate(
                t,
                [RISE_AT + i * RISE_GAP, RISE_AT + i * RISE_GAP + RISE_LEN],
                [0, 1],
                { ...CLAMP, easing: EASE_OUT }
              );
              return /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    position: "absolute",
                    left: gx * F,
                    top: 0,
                    height: F * 1.3,
                    lineHeight: `${F}px`,
                    whiteSpace: "pre",
                    fontFamily: bricolage.fontFamily,
                    fontWeight: 500,
                    fontSize: F,
                    fontFeatureSettings: '"tnum" 1',
                    color: i >= suffixFrom ? spot : c.ink,
                    transform: `translateY(${((1 - p) * F * 0.95).toFixed(2)}px)`
                  },
                  children: ch
                },
                `g${i}`
              );
            })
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
          width: labelW,
          fontFamily: bricolage.fontFamily,
          fontWeight: 400,
          fontSize: labelSize,
          letterSpacing: "-0.02em",
          lineHeight: 1.1,
          color: c.ink,
          textWrap: "balance"
        },
        children: labelWords.map((w, i) => {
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
                  transform: `translateY(${((1 - p) * labelSize * 0.6).toFixed(2)}px)`
                },
                children: w
              }
            ),
            i < labelWords.length - 1 ? " " : ""
          ] }, `${w}-${i}`);
        })
      }
    ) : null,
    transparent ? null : /* @__PURE__ */ jsx(Grain, { opacity: c.grain })
  ] });
}
export {
  LeanCount
};
