/*
 * Packed Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/packed-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Figtree) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Figtree
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Figtree", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/packed-count/index.tsx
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
var figtree = loadFont("normal", {
  weights: ["500"],
  subsets: ["latin"]
});
var SKY = "#1185FE";
var THEMES = {
  dark: { bg: "#0B0F14", ink: "#F5F8FA" },
  light: { bg: "#FFFFFF", ink: "#0B0F14" }
};
var TIGHT = -0.03;
var FONT_PX = 400;
var RISE_AT = 0;
var RISE_LEN = 16;
var RISE_GAP = 3;
var LABEL_AT = 10;
var COUNT_AT = 18;
var COUNT_LEN = 64;
var FILL_AT = 80;
var FILL_LEN = 20;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_COUNT = Easing.bezier(0.42, 0, 0.3, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function group(n) {
  const s = String(Math.max(0, Math.floor(n)));
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const fromEnd = s.length - i;
    if (i > 0 && fromEnd % 3 === 0) out += ",";
    out += s[i];
  }
  return out;
}
function buildSlots(value, prefix, suffix) {
  const body = Array.from(group(value));
  const slots = [];
  Array.from(prefix).forEach((ch) => {
    slots.push({ ch, index: slots.length, kind: "fix", place: -1 });
  });
  let digitsRight = body.filter((c) => c !== ",").length;
  for (const ch of body) {
    if (ch === ",") {
      slots.push({ ch, index: slots.length, kind: "sep", place: digitsRight });
    } else {
      digitsRight--;
      slots.push({
        ch,
        index: slots.length,
        kind: "digit",
        place: digitsRight
      });
    }
  }
  Array.from(suffix).forEach((ch) => {
    slots.push({ ch, index: slots.length, kind: "fix", place: -1 });
  });
  return slots;
}
function measure(slots, label) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("packed-count: no 2d context");
  ctx.font = `500 ${FONT_PX}px "${figtree.fontFamily}"`;
  let cell = 0;
  for (const d of "0123456789") {
    cell = Math.max(cell, ctx.measureText(d).width / FONT_PX);
  }
  const adv = {};
  for (const s of slots) {
    if (s.kind !== "digit") adv[s.ch] = ctx.measureText(s.ch).width / FONT_PX;
  }
  const zm = ctx.measureText("0");
  const cap = zm.actualBoundingBoxAscent / FONT_PX;
  const asc = zm.fontBoundingBoxAscent / FONT_PX;
  const desc = zm.fontBoundingBoxDescent / FONT_PX;
  return {
    cell,
    adv,
    cap,
    asc,
    desc,
    label: label ? ctx.measureText(label).width / FONT_PX : 0
  };
}
function useMetrics(slots, label) {
  const [metrics, setMetrics] = useState(null);
  const [handle] = useState(() => delayRender("packed-count: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    Promise.all([
      figtree.waitUntilDone(),
      document.fonts.load(`500 100px "${figtree.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      setMetrics(measure(slots, label));
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [slots, label, handle]);
  return metrics;
}
function PackedCount({
  value = 41900,
  from = 120,
  prefix = "",
  suffix = "",
  label = "replays on a single launch clip",
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const bg = background ?? c.bg;
  const sky = accent ?? SKY;
  const target = Math.max(1, Math.floor(Math.abs(value)));
  const start = Math.min(target, Math.max(1, Math.floor(Math.abs(from))));
  const slots = useMemo(
    () => buildSlots(target, prefix, suffix),
    [target, prefix, suffix]
  );
  const m = useMetrics(slots, label);
  const logA = Math.log(start);
  const logB = Math.log(target);
  const countAt = (frame) => {
    const p = interpolate(frame, [COUNT_AT, COUNT_AT + COUNT_LEN], [0, 1], {
      ...CLAMP,
      easing: EASE_COUNT
    });
    if (p >= 1) return target;
    const v = Math.floor(Math.exp(logA + (logB - logA) * p) + 1e-6);
    return Math.min(target, Math.max(start, v));
  };
  const joinAt = useMemo(() => {
    const startDigits = String(start).length;
    const out = [];
    const maxPlace = String(target).length;
    for (let place = 0; place < maxPlace; place++) {
      if (place < startDigits) {
        out.push(Number.NEGATIVE_INFINITY);
        continue;
      }
      const need = 10 ** place;
      let f = COUNT_AT;
      while (f < COUNT_AT + COUNT_LEN) {
        const p = interpolate(f, [COUNT_AT, COUNT_AT + COUNT_LEN], [0, 1], {
          ...CLAMP,
          easing: EASE_COUNT
        });
        if (Math.exp(logA + (logB - logA) * p) >= need) break;
        f += 0.25;
      }
      out.push(f);
    }
    return out;
  }, [start, target, logA, logB]);
  if (!m) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: bg } });
  }
  const margin = Math.min(W, H) * 0.065;
  const advOf = (s) => s.kind === "digit" ? m.cell : m.adv[s.ch];
  const finalSum = slots.reduce((a, s) => a + advOf(s), 0);
  const finalSpan = finalSum + TIGHT * (slots.length - 1);
  const F = Math.min(H * 0.56, (W - margin * 2) / finalSpan);
  const span = finalSpan * F;
  const left = margin;
  const presence = slots.map((s) => {
    if (s.kind === "fix") return 1;
    const at = joinAt[s.place] + (s.kind === "sep" ? 3 : 0);
    if (!Number.isFinite(at)) return 1;
    return spring({
      frame: t - at,
      fps,
      config: {
        damping: 22,
        stiffness: 150,
        mass: 0.8,
        overshootClamping: true
      }
    });
  });
  let sumAdv = 0;
  let count = 0;
  slots.forEach((s, i) => {
    sumAdv += presence[i] * advOf(s) * F;
    count += presence[i];
  });
  const gap = count > 1 ? (span - sumAdv) / (count - 1) : 0;
  const xs = [];
  let cursor = left;
  slots.forEach((s, i) => {
    const p = presence[i];
    const a = advOf(s) * F;
    xs.push(cursor - (1 - p) * a);
    cursor += p * (a + gap);
  });
  const shown = group(countAt(t));
  const shownDigits = Array.from(shown).filter((ch) => ch !== ",");
  const digitSlots = slots.filter((s) => s.kind === "digit");
  const baseY = H - margin - m.desc * F * 0.35;
  const lineTop = baseY - (m.asc + (1 - m.asc - m.desc) / 2) * F;
  const maskTop = baseY - m.cap * F - F * 0.12;
  const maskH = m.cap * F + F * 0.3;
  const labelSize = label ? Math.min(H * 0.064, W * 0.06, (W - margin * 2) * 0.9 / m.label) : 0;
  const fillStep = slots.length > 1 ? 10 / (slots.length - 1) : 0;
  const firstPresent = slots.findIndex((_, i) => presence[i] > 0.999);
  const glyphs = [];
  slots.forEach((s, i) => {
    const p = presence[i];
    if (p <= 1e-3) return;
    let ch = s.ch;
    if (s.kind === "digit") {
      const k = digitSlots.length - 1 - s.place;
      const fromRight = shownDigits.length - 1 - s.place;
      ch = fromRight >= 0 ? shownDigits[fromRight] : digitSlots[k].ch;
    }
    const opening = s.kind === "fix" || !Number.isFinite(joinAt[s.place]);
    const order = Math.max(0, i - Math.max(0, firstPresent));
    const intro = opening ? interpolate(
      t,
      [RISE_AT + order * RISE_GAP, RISE_AT + order * RISE_GAP + RISE_LEN],
      [0, 1],
      { ...CLAMP, easing: EASE_OUT }
    ) : 1;
    const opacity = interpolate(p, [0, 0.55], [0, 1], CLAMP);
    const fillP = interpolate(
      t,
      [FILL_AT + i * fillStep, FILL_AT + i * fillStep + FILL_LEN],
      [0, 1],
      { ...CLAMP, easing: EASE_OUT }
    );
    const w = advOf(s) * F;
    const style = {
      position: "absolute",
      left: xs[i],
      top: lineTop - maskTop + (1 - intro) * maskH * 1.05,
      width: w,
      textAlign: "center",
      fontFamily: figtree.fontFamily,
      fontWeight: 500,
      fontSize: F,
      height: F * 1.3,
      lineHeight: `${F}px`,
      whiteSpace: "pre",
      opacity,
      color: c.ink
    };
    glyphs.push(
      /* @__PURE__ */ jsx("div", { style, children: ch }, `s${s.index}`)
    );
    if (fillP > 0) {
      glyphs.push(
        /* @__PURE__ */ jsx(
          "div",
          {
            style: { ...style, opacity: opacity * fillP, color: sky },
            children: ch
          },
          `f${s.index}`
        )
      );
    }
  });
  const labelP = interpolate(t, [LABEL_AT, LABEL_AT + 18], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: bg, overflow: "hidden" }, children: [
    label ? /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: margin,
          top: margin - labelSize * 0.1,
          height: labelSize * 1.3,
          overflow: "hidden",
          fontFamily: figtree.fontFamily,
          fontWeight: 500,
          fontSize: labelSize,
          lineHeight: `${labelSize * 1.2}px`,
          letterSpacing: "-0.015em",
          color: c.ink,
          whiteSpace: "pre"
        },
        children: /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              transform: `translateY(${((1 - labelP) * labelSize * 1.3).toFixed(2)}px)`
            },
            children: label
          }
        )
      }
    ) : null,
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: 0,
          width: W,
          top: maskTop,
          height: maskH,
          overflow: "hidden"
        },
        children: glyphs
      }
    )
  ] });
}
export {
  PackedCount
};
