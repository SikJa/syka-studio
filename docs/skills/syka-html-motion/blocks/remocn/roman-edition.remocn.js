/*
 * Roman Edition: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/roman-edition
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Archivo -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Archivo
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Archivo", estilo, opciones);
var loadVariableFont = loadFont;
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/roman-edition/index.tsx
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
var archivo = loadVariableFont("normal", { subsets: ["latin"] });
var THEMES = {
  dark: {
    bg: "#0E4D4A",
    ink: "#F4E9D8",
    accent: "#FF6B4A",
    band: "#FFC93C",
    numeral: "#0E4D4A"
  },
  light: {
    bg: "#F4E9D8",
    ink: "#0E4D4A",
    accent: "#FF6B4A",
    band: "#0E4D4A",
    numeral: "#F4E9D8"
  }
};
var FVS_NUMERAL = '"wdth" 125, "wght" 500';
var FVS_TEXT = '"wdth" 125, "wght" 420';
var NUMERALS = [
  [1e3, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"]
];
function toRoman(n) {
  let v = Math.max(1, Math.min(3999, Math.round(n)));
  let out = "";
  for (const [k, s] of NUMERALS) {
    while (v >= k) {
      out += s;
      v -= k;
    }
  }
  return out;
}
function sequence(from, to) {
  const a = Math.max(1, Math.round(Math.min(from, to)));
  const b = Math.max(1, Math.round(to));
  if (b - a <= 15) {
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }
  const out = [];
  for (let v2 = a; v2 <= Math.min(b, a + 4); v2++) out.push(v2);
  const steps = [5, 10, 50, 100, 500, 1e3];
  const unit = steps.find((u) => (b - a) / u <= 9) ?? 1e3;
  let v = Math.ceil((out[out.length - 1] + 1) / unit) * unit;
  while (v < b) {
    out.push(v);
    v += unit;
  }
  out.push(b);
  return out;
}
var TRACK = 0.02;
var FONT_PX = 200;
var START = 16;
var SLOW = 8;
var FAST = 3.5;
var MOVE = 10;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IN = Easing.bezier(0.5, 0, 0.75, 0);
var EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function measure() {
  const probe = document.createElement("span");
  Object.assign(probe.style, {
    position: "absolute",
    left: "-99999px",
    top: "0",
    visibility: "hidden",
    whiteSpace: "pre",
    fontFamily: `"${archivo.fontFamily}"`,
    fontVariationSettings: FVS_NUMERAL,
    fontSize: `${FONT_PX}px`,
    lineHeight: "1"
  });
  document.body.appendChild(probe);
  const adv = {};
  for (const ch of "IVXLCDM") {
    probe.textContent = ch;
    adv[ch] = probe.getBoundingClientRect().width / FONT_PX + TRACK;
  }
  probe.remove();
  let capTop = 0.72;
  let baseline = 0.8;
  const ctx = document.createElement("canvas").getContext("2d");
  if (ctx) {
    ctx.font = `500 ${FONT_PX}px "${archivo.fontFamily}"`;
    const box = ctx.measureText("IVXLCDM");
    const asc = box.fontBoundingBoxAscent / FONT_PX;
    const desc = box.fontBoundingBoxDescent / FONT_PX;
    capTop = box.actualBoundingBoxAscent / FONT_PX;
    baseline = (1 - (asc + desc)) / 2 + asc;
  }
  return { adv, capTop, baseline };
}
function useMetrics() {
  const [metrics, setMetrics] = useState(null);
  const [handle] = useState(() => delayRender("roman-edition: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      archivo.waitUntilDone(),
      document.fonts.load(`500 100px "${archivo.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setMetrics(measure());
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [handle]);
  return metrics;
}
function layout(str, adv) {
  const seen = {};
  const chars = Array.from(str);
  const total = chars.reduce((s, ch) => s + (adv[ch] ?? 0.5), 0) - TRACK;
  let x = -total / 2;
  return chars.map((ch) => {
    const n = seen[ch] ?? 0;
    seen[ch] = n + 1;
    const g = { key: `${ch}${n}`, ch, x };
    x += adv[ch] ?? 0.5;
    return g;
  });
}
function RomanEdition({
  value = 14,
  from = 1,
  eyebrow = "Launch Week",
  tagline = "Five days of new scenes, one every morning.",
  showNumber = true,
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const spot = accent ?? c.accent;
  const bg = background ?? c.bg;
  const m = useMetrics();
  const seq = useMemo(() => sequence(from, value), [from, value]);
  const romans = useMemo(() => seq.map(toRoman), [seq]);
  const times = useMemo(() => {
    const out = [];
    let at = START;
    const n = seq.length;
    for (let k2 = 0; k2 < n; k2++) {
      out.push(at);
      const p = n > 1 ? k2 / (n - 1) : 1;
      const u = Math.abs(p - 0.5) * 2;
      const gap = k2 < 3 ? SLOW + 1 : FAST + (SLOW - FAST) * u ** 2.2;
      at += gap;
    }
    return out;
  }, [seq]);
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: bg } });
  }
  const layouts = romans.map((r) => layout(r, m.adv));
  const widest = Math.max(
    ...romans.map(
      (r) => Array.from(r).reduce((s, ch) => s + (m.adv[ch] ?? 0.5), 0) - TRACK
    )
  );
  const portrait = H > W * 1.1;
  const M = Math.min(W, H) * 0.075;
  const F = Math.min(
    W * (portrait ? 0.84 : 0.72) / widest,
    H * (portrait ? 0.2 : 0.34) / m.capTop
  );
  let k = 0;
  for (let q = 1; q < times.length; q++) if (t >= times[q]) k = q;
  const lastAt = times[times.length - 1];
  const capPx = m.capTop * F;
  const bandH = capPx * 1.56;
  const bandTop = H / 2 - bandH / 2 - (portrait ? 0 : H * 0.02);
  const baseY = bandTop + bandH / 2 + capPx / 2;
  const lineTop = baseY - m.baseline * F;
  const bandP = interpolate(t, [0, 16], [0, 1], {
    ...CLAMP,
    easing: EASE_IN_OUT
  });
  const intro = interpolate(t, [START - 8, START + 8], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const smallSize = portrait ? W * 0.044 : H * 0.042;
  const tagSize = portrait ? W * 0.06 : H * 0.058;
  const tagAt = lastAt + 8;
  const glyphStyle = (x, y, opacity) => ({
    position: "absolute",
    left: W / 2 + x * F,
    top: lineTop - bandTop + y,
    fontFamily: archivo.fontFamily,
    fontVariationSettings: FVS_NUMERAL,
    fontSize: F,
    lineHeight: `${F}px`,
    whiteSpace: "pre",
    color: c.numeral,
    opacity
  });
  const nodes = [];
  const cur = layouts[k];
  if (k === 0) {
    for (const g of cur) {
      const y = (1 - intro) * bandH * 0.9;
      nodes.push(
        /* @__PURE__ */ jsx("div", { style: glyphStyle(g.x, y, 1), children: g.ch }, `c-${g.key}`)
      );
    }
  } else {
    const prev = layouts[k - 1];
    const T = times[k];
    const room = k < times.length - 1 ? times[k + 1] - T : MOVE + 4;
    const span = Math.min(MOVE, room);
    const dOut = Math.max(1.5, span * 0.42);
    const inAt = T + span * 0.34;
    const pm = interpolate(t, [T, T + span], [0, 1], {
      ...CLAMP,
      easing: EASE_IN_OUT
    });
    const pin = interpolate(t, [inAt, T + span], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT
    });
    const pout = interpolate(t, [T, T + dOut], [0, 1], {
      ...CLAMP,
      easing: EASE_IN
    });
    const prevMap = new Map(prev.map((g) => [g.key, g]));
    const curMap = new Map(cur.map((g) => [g.key, g]));
    for (const g of cur) {
      const p = prevMap.get(g.key);
      if (p) {
        const x = p.x + (g.x - p.x) * pm;
        nodes.push(
          /* @__PURE__ */ jsx("div", { style: glyphStyle(x, 0, 1), children: g.ch }, `c-${g.key}`)
        );
      } else {
        const y = (1 - pin) * bandH * 0.7;
        nodes.push(
          /* @__PURE__ */ jsx(
            "div",
            {
              style: glyphStyle(g.x, y, Math.min(1, pin * 1.6)),
              children: g.ch
            },
            `c-${g.key}`
          )
        );
      }
    }
    for (const g of prev) {
      if (curMap.has(g.key)) continue;
      if (pout >= 1) continue;
      const y = -pout * bandH * 0.6;
      nodes.push(
        /* @__PURE__ */ jsx("div", { style: glyphStyle(g.x, y, 1 - pout), children: g.ch }, `o-${g.key}`)
      );
    }
  }
  const arabic = seq[k];
  const digits = String(Math.round(value)).length;
  const numLabel = `No. ${String(arabic).padStart(Math.max(2, digits), "0")}`;
  const tagWords = tagline ? tagline.split(" ") : [];
  const textBase = {
    fontFamily: archivo.fontFamily,
    fontVariationSettings: FVS_TEXT,
    lineHeight: 1.15,
    letterSpacing: "-0.01em",
    whiteSpace: "pre"
  };
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          top: bandTop,
          width: W,
          height: bandH,
          background: c.band,
          overflow: "hidden",
          clipPath: `inset(0 ${((1 - bandP) * 50).toFixed(3)}% 0 ${((1 - bandP) * 50).toFixed(3)}%)`
        },
        children: nodes
      }
    ),
    eyebrow ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...textBase,
          position: "absolute",
          left: M,
          top: bandTop - smallSize * 1.7,
          fontSize: smallSize,
          color: c.ink,
          opacity: intro,
          transform: `translateY(${((1 - intro) * smallSize * 0.6).toFixed(2)}px)`
        },
        children: eyebrow
      }
    ) : null,
    showNumber ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...textBase,
          position: "absolute",
          right: M,
          top: bandTop - smallSize * 1.7,
          fontSize: smallSize,
          fontFeatureSettings: '"tnum" 1',
          color: spot,
          opacity: intro,
          transform: `translateY(${((1 - intro) * smallSize * 0.6).toFixed(2)}px)`
        },
        children: numLabel
      }
    ) : null,
    tagWords.length > 0 ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...textBase,
          position: "absolute",
          left: M,
          width: portrait ? W - M * 2 : W * 0.62,
          top: bandTop + bandH + tagSize * 0.7,
          fontSize: tagSize,
          whiteSpace: "normal",
          textWrap: "balance",
          color: c.ink
        },
        children: tagWords.map((w, i) => {
          const p = interpolate(
            t,
            [tagAt + i * 3, tagAt + i * 3 + 16],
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
                  transform: `translateY(${((1 - p) * tagSize * 0.6).toFixed(2)}px)`
                },
                children: w
              }
            ),
            i < tagWords.length - 1 ? " " : ""
          ] }, `${w}-${i}`);
        })
      }
    ) : null
  ] });
}
export {
  RomanEdition
};
