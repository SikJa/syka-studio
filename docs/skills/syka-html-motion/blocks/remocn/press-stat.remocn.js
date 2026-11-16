/*
 * Press Stat: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/press-stat
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:IBMPlexMono
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("IBMPlexMono", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/press-stat/index.tsx
import { useEffect, useRef, useState } from "react";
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
import { jsx } from "react/jsx-runtime";
var plex = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var GREEN = { dark: "#00C805", light: "#00873C" };
var THEMES = {
  dark: { bg: "#000000", ink: "#FFFFFF" },
  light: { bg: "#FFFFFF", ink: "#000000" }
};
var RISE_LEN = 14;
var RISE_GAP = 4;
var PRESS_AT = 30;
var COUNT_LEN = 42;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_COUNT = Easing.bezier(0.45, 0, 0.2, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var INFLATE = { damping: 16, stiffness: 70, mass: 1 };
function measure() {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) throw new Error("press-stat: no 2d context");
  ctx.font = `500 100px "${plex.fontFamily}"`;
  const m = ctx.measureText("0000000000");
  const asc = m.fontBoundingBoxAscent / 100;
  const desc = m.fontBoundingBoxDescent / 100;
  return {
    adv: m.width / 1e3,
    cap: m.actualBoundingBoxAscent / 100,
    base: (1 - (asc + desc)) / 2 + asc
  };
}
function useMetrics() {
  const [m, setM] = useState(null);
  const [handle] = useState(() => delayRender("press-stat: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      plex.waitUntilDone(),
      document.fonts.load(`500 100px "${plex.fontFamily}"`),
      document.fonts.load(`400 100px "${plex.fontFamily}"`)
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
var fmt = (n) => Math.max(0, Math.floor(n)).toLocaleString("en-US");
function PressStat({
  before = "Edit time down",
  value = 73,
  from = 0,
  prefix = "",
  suffix = "%",
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const green = accent ?? GREEN[theme];
  const m = useMetrics();
  const transparent = background === "transparent";
  const stage = transparent ? "transparent" : background ?? c.bg;
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: stage } });
  }
  const portrait = H > W * 1.1;
  const margin = Math.min(W, H) * (portrait ? 0.07 : 0.075);
  const M = W - 2 * margin;
  const target = Math.max(0, Math.floor(value));
  const start = Math.min(target, Math.max(0, Math.floor(from)));
  const pCount = interpolate(t, [PRESS_AT, PRESS_AT + COUNT_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_COUNT
  });
  const shown = Math.round(start + (target - start) * pCount);
  const numText = `${prefix}${fmt(shown)}${suffix}`;
  const finalText = `${prefix}${fmt(target)}${suffix}`;
  const startText = `${prefix}${fmt(start)}${suffix}`;
  const len = (s) => Array.from(s).length;
  const words = before.split(" ").filter(Boolean);
  const wordsEm = len(before) * m.adv;
  const gapEm = m.adv;
  const Fw = Math.min(
    H * (portrait ? 0.045 : 0.085),
    M * 0.82 / (wordsEm + (words.length ? gapEm : 0) + len(startText) * m.adv)
  );
  const Fh = Math.min(
    H * (portrait ? 0.3 : 0.62) / m.cap,
    M * 0.58 / (len(finalText) * m.adv)
  );
  const g = spring({ frame: t - PRESS_AT, fps, config: INFLATE });
  const gc = Math.min(1, Math.max(0, g));
  const Fn = Fw + (Fh - Fw) * g;
  const numW = len(numText) * m.adv * Fn;
  const line0 = (wordsEm + (words.length ? gapEm : 0) + len(startText) * m.adv) * Fw;
  const left0 = (W - line0) / 2;
  const numRight0 = left0 + line0;
  const numRight = numRight0 + (W - margin - numRight0) * gc;
  const numLeft = numRight - numW;
  const wordsLeft = left0 + (margin - left0) * gc;
  const room = numLeft - gapEm * Fw - wordsLeft;
  const Fwords = words.length ? Math.max(Fw * 0.3, Math.min(Fw, room / Math.max(0.01, wordsEm))) : Fw;
  const base0 = (H + m.cap * Fw) / 2;
  const base1 = (H + m.cap * Fh) / 2;
  const baseY = base0 + (base1 - base0) * gc;
  const rise = (i) => interpolate(t, [i * RISE_GAP, i * RISE_GAP + RISE_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const masked = (key, x2, F, r, text, color, weight) => {
    const h = F * 1.25;
    return /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: x2 - F * 0.05,
          top: baseY - m.cap * F - F * 0.2,
          width: len(text) * m.adv * F + F * 0.1,
          height: h,
          overflow: "hidden"
        },
        children: /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: F * 0.05,
              top: F * 0.2 + m.cap * F - m.base * F + (1 - r) * h,
              height: F,
              lineHeight: `${F}px`,
              fontFamily: plex.fontFamily,
              fontWeight: weight,
              fontSize: F,
              whiteSpace: "pre",
              color
            },
            children: text
          }
        )
      },
      key
    );
  };
  const nodes = [];
  let x = wordsLeft;
  words.forEach((w, i) => {
    nodes.push(masked(`w${i}`, x, Fwords, rise(i), w, c.ink, 400));
    x += (len(w) + 1) * m.adv * Fwords;
  });
  nodes.push(masked("n", numLeft, Fn, rise(words.length), numText, green, 500));
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: stage, overflow: "hidden" }, children: nodes });
}
export {
  PressStat
};
