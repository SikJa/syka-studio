/*
 * Diminuendo: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/diminuendo
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Arimo -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Arimo
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Arimo", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/diminuendo/index.tsx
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
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var arimo = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var tone = (ink, field, k) => `color-mix(in oklab, ${ink} ${k}%, ${field})`;
var THEMES = {
  dark: {
    bg: (_a) => "#000000",
    label: (a) => a,
    ramp: (a) => [
      a,
      tone(a, "#000", 74),
      tone(a, "#000", 54),
      tone(a, "#000", 40)
    ],
    spin: (_a) => "#000000"
  },
  light: {
    bg: (a) => a,
    label: (_a) => "#000000",
    ramp: (a) => [
      "#000000",
      tone("#000", a, 76),
      tone("#000", a, 56),
      tone("#000", a, 42)
    ],
    spin: (a) => a
  }
};
var WEIGHT = 500;
var HEAD = 1.06;
var TRACK = -0.02;
var INTRO_LEN = 14;
var COUNT_AT = 8;
var COUNT_LEN = 64;
var BIRTH_LEN = 10;
var ROLL_LEN = 6;
var LABEL_AT = 4;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_COUNT = Easing.bezier(0.33, 0.05, 0.2, 1);
var EASE_ROLL = Easing.bezier(0.3, 0, 0.2, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function measure(sep, prefix, suffix) {
  const probe = document.createElement("span");
  Object.assign(probe.style, {
    position: "absolute",
    left: "-99999px",
    top: "0",
    visibility: "hidden",
    whiteSpace: "pre",
    fontFamily: `"${arimo.fontFamily}"`,
    fontSize: "100px",
    lineHeight: "1",
    fontWeight: WEIGHT,
    fontFeatureSettings: '"tnum" 1'
  });
  document.body.appendChild(probe);
  const w = (s) => {
    if (!s) return 0;
    probe.textContent = s;
    return probe.getBoundingClientRect().width / 100;
  };
  let digit = 0;
  for (let d = 0; d < 10; d++) digit = Math.max(digit, w(String(d)));
  const m = { digit, sep: w(sep), prefix: w(prefix), suffix: w(suffix) };
  probe.remove();
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let baseline = 0.8;
  let figTop = 0.7;
  if (ctx) {
    ctx.font = `${WEIGHT} 200px "${arimo.fontFamily}"`;
    const fm = ctx.measureText("0123456789");
    const asc = fm.fontBoundingBoxAscent / 200;
    const desc = fm.fontBoundingBoxDescent / 200;
    baseline = (1 - (asc + desc)) / 2 + asc;
    figTop = fm.actualBoundingBoxAscent / 200;
  }
  return { ...m, baseline, figTop };
}
function useMetrics(sep, prefix, suffix) {
  const key = [sep, prefix, suffix].join("");
  const [state, setState] = useState(null);
  const [handle] = useState(() => delayRender("diminuendo: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    const [a, b, c] = key.split("");
    Promise.all([
      arimo.waitUntilDone(),
      document.fonts.load(`${WEIGHT} 100px "${arimo.fontFamily}"`),
      document.fonts.load(`400 100px "${arimo.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setState({ key, m: measure(a, b, c) });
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
function rampAt(ramp, u) {
  const s = Math.min(Math.max(u, 0), 1) * (ramp.length - 1);
  const i = Math.min(Math.floor(s), ramp.length - 2);
  const f = s - i;
  return `color-mix(in oklab, ${ramp[i]} ${((1 - f) * 100).toFixed(1)}%, ${ramp[i + 1]})`;
}
function placesOf(v) {
  return Math.max(1, Math.floor(Math.log10(Math.max(1, v))) + 1);
}
function Diminuendo({
  value = 86e4,
  from = 0,
  prefix = "",
  suffix = "",
  label = "frames rendered from the registry last month",
  ratio = 0.8,
  separator = ",",
  accent = "#8ACE00",
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const c = THEMES[theme];
  const bg = background ?? c.bg(accent);
  const ramp = c.ramp(accent);
  const m = useMetrics(separator, prefix, suffix);
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: bg } });
  }
  const lo = Math.max(0, Math.round(Math.min(from, value)));
  const hi = Math.max(0, Math.round(value));
  const g = 1 / Math.min(0.95, Math.max(0.5, ratio));
  const logLo = Math.log10(lo + 1);
  const logHi = Math.log10(hi + 1);
  const valueAt = (f) => {
    const p = EASE_COUNT(Math.min(1, Math.max(0, (f - COUNT_AT) / COUNT_LEN)));
    if (p >= 1) return hi;
    return Math.round(10 ** (logLo + (logHi - logLo) * p) - 1);
  };
  const nFinal = placesOf(hi);
  const birthOf = (p) => {
    if (p === 0 || placesOf(lo) > p) return Number.NEGATIVE_INFINITY;
    for (let f = COUNT_AT; f <= COUNT_AT + COUNT_LEN; f += 0.5) {
      if (valueAt(f) >= 10 ** p) return f;
    }
    return COUNT_AT + COUNT_LEN;
  };
  const presence = Array.from({ length: nFinal }, (_, p) => {
    const b = birthOf(p);
    if (!Number.isFinite(b)) return 1;
    return interpolate(t, [b, b + BIRTH_LEN], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT
    });
  });
  const leadEff = presence.reduce((s, a, p) => p > 0 ? s + a : s, 0);
  const sizeAt = (p) => g ** p;
  const slot = (p) => (m.digit + TRACK) * sizeAt(p);
  const hasSep = separator.length > 0;
  const sepAfter = (p) => hasSep && p >= 3 && p % 3 === 0;
  const sepW = (p) => (m.sep + TRACK) * sizeAt(p);
  const prefixW = (lead) => (m.prefix + TRACK) * sizeAt(lead);
  const suffixW = m.suffix * sizeAt(-1);
  const widthWith = (a) => {
    let w = 0;
    for (let p = 0; p < a.length; p++) {
      if (a[p] <= 0) continue;
      w += slot(p) * (0.62 + 0.38 * a[p]);
      if (sepAfter(p)) w += sepW(p) * a[p];
    }
    const leadSize = a.reduce((s, x2, p) => p > 0 ? s + x2 : s, 0);
    return w + prefixW(leadSize) + suffixW;
  };
  const widthFinal = widthWith(Array.from({ length: nFinal }, () => 1));
  const widthNow = widthWith(presence);
  const vertical = H > W;
  const M = Math.min(W, H) * 0.08;
  const maxW = W - 2 * M;
  const capMax = H * (vertical ? 0.24 : 0.54);
  const S0 = Math.min(
    maxW / widthFinal,
    capMax / (m.figTop * sizeAt(nFinal - 1))
  );
  const tallest = presence.reduce(
    (best, a, p) => a > 0 ? Math.max(best, sizeAt(p) * (0.62 + 0.38 * a)) : best,
    sizeAt(0)
  );
  const K = Math.min(
    maxW / (widthNow * S0),
    capMax / (m.figTop * S0 * Math.max(tallest, g ** leadEff))
  );
  const unit = S0 * K;
  const v = valueAt(t);
  const intro = interpolate(t, [0, INTRO_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const baseY = H - M;
  const left = M;
  const spinning = (p) => {
    const cur = Math.floor(v / 10 ** p);
    const before = Math.floor(valueAt(t - 3) / 10 ** p);
    return cur !== before;
  };
  const rollOf = (p) => {
    const cur = Math.floor(v / 10 ** p) % 10;
    for (let k = 1; k <= ROLL_LEN; k++) {
      const prev = Math.floor(valueAt(t - k) / 10 ** p) % 10;
      if (prev !== cur) {
        const earlier = Math.floor(valueAt(t - k - 1) / 10 ** p) % 10;
        if (earlier !== prev) return { from: prev, p: 1 };
        return { from: prev, p: EASE_ROLL(k / ROLL_LEN) };
      }
    }
    return { from: cur, p: 1 };
  };
  const items = [];
  let x = left;
  let leadNow = 0;
  presence.forEach((a, p) => {
    if (a > 0) leadNow = p;
  });
  const colorFor = (p) => rampAt(ramp, leadEff <= 0 ? 0 : (leadEff - p) / Math.max(1, leadEff));
  if (prefix) {
    const size = sizeAt(leadEff) * unit;
    items.push(
      /* @__PURE__ */ jsx(
        Glyph,
        {
          text: prefix,
          x,
          baseY,
          size,
          m,
          color: colorFor(leadEff),
          rise: 1 - intro
        },
        "prefix"
      )
    );
    x += prefixW(leadEff) * unit;
  }
  for (let p = nFinal - 1; p >= 0; p--) {
    const a = presence[p];
    if (a <= 0) continue;
    const size = sizeAt(p) * unit;
    const scale = 0.62 + 0.38 * a;
    const w = slot(p) * unit * scale;
    const digit = Math.floor(v / 10 ** p) % 10;
    const roll = p >= leadNow - 1 ? { from: digit, p: 1 } : rollOf(p);
    const spin = spinning(p) && t < COUNT_AT + COUNT_LEN;
    const base = colorFor(p);
    const color = spin ? `color-mix(in oklab, ${base} 72%, ${c.spin(accent)})` : base;
    items.push(
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: x + (w - slot(p) * unit * scale) / 2,
            top: baseY - size * m.figTop * HEAD * scale,
            width: slot(p) * unit * scale,
            height: size * (m.figTop * HEAD + 0.06) * scale,
            overflow: "hidden",
            opacity: Math.min(1, a * 1.6)
          },
          children: /* @__PURE__ */ jsx(
            RollDigit,
            {
              digit,
              prev: roll.from,
              p: roll.p,
              size: size * scale,
              m,
              color,
              rise: p === leadNow && leadNow === 0 ? 1 - intro : 0
            }
          )
        },
        `d${p}`
      )
    );
    x += w;
    if (sepAfter(p)) {
      const sw = sepW(p) * unit * a;
      items.push(
        /* @__PURE__ */ jsx(
          Glyph,
          {
            text: separator,
            x: x - sepW(p) * unit * 0.12,
            baseY,
            size: sizeAt(p) * unit,
            m,
            color: colorFor(p),
            opacity: a
          },
          `s${p}`
        )
      );
      x += sw;
    }
  }
  if (suffix) {
    items.push(
      /* @__PURE__ */ jsx(
        Glyph,
        {
          text: suffix,
          x: x + 0.04 * unit,
          baseY,
          size: sizeAt(-1) * unit,
          m,
          color: colorFor(-1),
          rise: 1 - intro
        },
        "suffix"
      )
    );
  }
  const labelIn = interpolate(t, [LABEL_AT, LABEL_AT + 18], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const labelSize = vertical ? W * 0.068 : H * 0.058;
  const labelBox = {
    left: M,
    width: Math.min(W - 2 * M, labelSize * 15),
    top: M - labelSize * 0.18,
    textAlign: "left"
  };
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: bg, overflow: "hidden" }, children: [
    items,
    label ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          ...labelBox,
          fontFamily: arimo.fontFamily,
          fontWeight: 400,
          fontSize: labelSize,
          lineHeight: 1.08,
          letterSpacing: "-0.025em",
          color: c.label(accent),
          textWrap: "balance",
          opacity: labelIn,
          transform: `translateY(${((1 - labelIn) * labelSize * 0.6).toFixed(2)}px)`
        },
        children: label.toLowerCase()
      }
    ) : null
  ] });
}
function Glyph({
  text,
  x,
  baseY,
  size,
  m,
  color,
  rise = 0,
  opacity = 1
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "absolute",
        left: x,
        top: baseY - m.baseline * size,
        fontFamily: arimo.fontFamily,
        fontWeight: WEIGHT,
        fontFeatureSettings: '"tnum" 1',
        fontSize: size,
        lineHeight: 1,
        whiteSpace: "pre",
        letterSpacing: `${TRACK}em`,
        color,
        opacity: opacity * (1 - rise),
        transform: `translateY(${(rise * size * 0.4).toFixed(2)}px)`
      },
      children: text
    }
  );
}
function RollDigit({
  digit,
  prev,
  p,
  size,
  m,
  color,
  rise
}) {
  const pitch = size * 1.2;
  const top = size * m.figTop * HEAD - m.baseline * size;
  const style = (dy) => ({
    position: "absolute",
    left: 0,
    right: 0,
    top: top + dy,
    textAlign: "center",
    fontFamily: arimo.fontFamily,
    fontWeight: WEIGHT,
    fontFeatureSettings: '"tnum" 1',
    fontSize: size,
    lineHeight: 1,
    color
  });
  const lift = rise * pitch;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    p < 1 ? /* @__PURE__ */ jsx("div", { style: style(-p * pitch), children: prev }) : null,
    /* @__PURE__ */ jsx("div", { style: style((1 - p) * pitch + lift), children: digit })
  ] });
}
export {
  Diminuendo
};
