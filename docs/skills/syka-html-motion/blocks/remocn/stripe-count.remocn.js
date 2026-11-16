/*
 * Stripe Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stripe-count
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

// ../references/remocn/registry/remocn/stripe-count/index.tsx
import { useEffect, useId, useRef, useState } from "react";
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
var RISE_AT = 0;
var RISE_LEN = 16;
var PAINT_AT = 16;
var PAINT_END = 76;
var LABEL_AT = 66;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function format(n) {
  return Math.round(n).toLocaleString("en-US");
}
function measureAll(label) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("stripe-count: no 2d context");
  const fam = `"${familjen.fontFamily}"`;
  ctx.font = `500 100px ${fam}`;
  const figH = ctx.measureText("0123456789").actualBoundingBoxAscent / 100;
  const cache = /* @__PURE__ */ new Map();
  const width = (raw) => {
    const s = raw.replace(/[0-9]/g, "0");
    const hit = cache.get(s);
    if (hit !== void 0) return hit;
    ctx.font = `500 100px ${fam}`;
    const w = ctx.measureText(s).width / 100 + TRACK * Array.from(s).length;
    cache.set(s, w);
    return w;
  };
  ctx.font = `400 100px ${fam}`;
  const labelW = label ? ctx.measureText(label).width / 100 : 0;
  return { figH, label: labelW, width };
}
function useMetrics(label) {
  const [state, setState] = useState(null);
  const [handle] = useState(() => delayRender("stripe-count: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      familjen.waitUntilDone(),
      document.fonts.load(`500 100px "${familjen.fontFamily}"`),
      document.fonts.load(`400 100px "${familjen.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setState({ key: label, m: measureAll(label) });
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [label, handle]);
  return state && state.key === label ? state.m : null;
}
function StripeCount({
  value = 184,
  from = 0,
  prefix = "",
  suffix = "",
  label = "scenes that take your brand colour from one prop",
  stripes = 12,
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const m = useMetrics(label);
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
  const paint = (time) => interpolate(time, [PAINT_AT, PAINT_END], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const p = paint(t);
  const text = `${prefix}${format(from + (value - from) * paint(t))}${suffix}`;
  const finalText = `${prefix}${format(value)}${suffix}`;
  const wFinal = m.width(finalText);
  const labelFs = (portrait ? 50 : 36) * s;
  const labelW = Math.min(W - pad * 2, labelFs * (portrait ? 16 : 22));
  const labelLines = Math.max(1, Math.ceil(m.label * labelFs / labelW));
  const bandH = label ? pad * 2 + labelFs * 1.22 * labelLines : H * (portrait ? 0.2 : 0.24);
  const F = Math.min((W - pad * 2) / wFinal, (H - bandH - pad * 2) / m.figH);
  const figH = m.figH * F;
  const baseY = H - pad;
  const right = W - pad;
  const rise = interpolate(t, [RISE_AT, RISE_AT + RISE_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const top = baseY - figH - F * 0.06;
  const bottom = Math.min(H, baseY + F * 0.16);
  const bandClipH = bottom - top;
  const dy = (1 - rise) * bandClipH;
  const n = Math.max(4, Math.round(stripes));
  const pitch = (figH + F * 0.06) / n;
  const firstY = baseY - figH - F * 0.06;
  const rows = Math.ceil(bandClipH / pitch);
  const reach = 0.55;
  const minK = 0.07;
  const outline = 1 - interpolate(p, [0.78, 1], [0, 1], CLAMP);
  const strokeW = Math.max(1.2, F * 65e-4);
  const ink = transparent ? c.ink : c.inkOnAccent;
  const labelWords = label ? label.split(" ") : [];
  const textProps = {
    x: right,
    y: baseY + dy,
    textAnchor: "end",
    fontFamily: familjen.fontFamily,
    fontWeight: 500,
    fontSize: F,
    letterSpacing: `${TRACK}em`,
    style: { fontVariantNumeric: "tabular-nums" }
  };
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        background: transparent ? "transparent" : hot,
        overflow: "hidden"
      },
      children: [
        transparent ? null : /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              width: W,
              height: bandH,
              background: field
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
              /* @__PURE__ */ jsxs("defs", { children: [
                /* @__PURE__ */ jsx("clipPath", { id: `${uid}t`, children: /* @__PURE__ */ jsx("text", { ...textProps, children: text }) }),
                /* @__PURE__ */ jsxs("filter", { id: `${uid}o`, x: "-5%", y: "-20%", width: "110%", height: "140%", children: [
                  /* @__PURE__ */ jsx(
                    "feMorphology",
                    {
                      in: "SourceAlpha",
                      operator: "erode",
                      radius: strokeW,
                      result: "in"
                    }
                  ),
                  /* @__PURE__ */ jsx("feComposite", { in: "SourceGraphic", in2: "in", operator: "out" })
                ] }),
                /* @__PURE__ */ jsx("clipPath", { id: `${uid}b`, children: /* @__PURE__ */ jsx("rect", { x: 0, y: top, width: W, height: bandClipH }) })
              ] }),
              /* @__PURE__ */ jsxs("g", { clipPath: `url(#${uid}b)`, children: [
                /* @__PURE__ */ jsx("g", { clipPath: `url(#${uid}t)`, children: Array.from({ length: rows }, (_, k) => {
                  const local = interpolate(
                    p * (1 + reach) - k / Math.max(1, rows - 1) * reach,
                    [0, 1],
                    [0, 1],
                    { ...CLAMP, easing: EASE_OUT }
                  );
                  const th = pitch * (minK + (1.04 - minK) * local);
                  const yc = firstY + dy + pitch * (k + 0.5);
                  return /* @__PURE__ */ jsx(
                    "rect",
                    {
                      x: 0,
                      y: yc - th / 2,
                      width: W,
                      height: th,
                      style: { fill: ink }
                    },
                    `s${k}`
                  );
                }) }),
                outline > 0 ? /* @__PURE__ */ jsx(
                  "text",
                  {
                    ...textProps,
                    filter: `url(#${uid}o)`,
                    opacity: outline,
                    style: { ...textProps.style, fill: ink },
                    children: text
                  }
                ) : null
              ] })
            ]
          }
        ),
        label ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: pad,
              width: labelW,
              top: pad - labelFs * 0.12,
              display: "flex",
              flexWrap: "wrap",
              columnGap: "0.26em",
              fontFamily: familjen.fontFamily,
              fontWeight: 400,
              fontSize: labelFs,
              lineHeight: 1.22,
              letterSpacing: "-0.01em",
              color: c.ink
            },
            children: labelWords.map((w, k) => {
              const q = interpolate(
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
                    opacity: q,
                    transform: `translateY(${((1 - q) * labelFs * 0.7).toFixed(2)}px)`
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
  StripeCount
};
