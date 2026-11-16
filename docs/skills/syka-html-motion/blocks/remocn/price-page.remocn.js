/*
 * Price Page: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/price-page
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (AlbertSans -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:AlbertSans
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("AlbertSans", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/price-page/index.tsx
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
import { jsx, jsxs } from "react/jsx-runtime";
var albert = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var THEMES = {
  dark: { bg: "#141414", ink: "#FFFFFF", accent: "#3DD9FF" },
  light: { bg: "#FFFFFF", ink: "#000000", accent: "#0077B6" }
};
var DEFAULT_LINES = [
  "Starter, Pro, Team, Enterprise",
  "Per seat, per month",
  "Billed yearly, save 20%",
  "Watermark on the free plan",
  "Three exports a month",
  "Overage fees may apply",
  "Contact sales"
];
var LH = 1.2;
var TRACK_LINE = -0.015;
var TRACK_PRICE = -0.04;
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_EXIT = Easing.bezier(0.6, 0, 0.9, 0.3);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function useWidths(keys) {
  const key = keys.join("");
  const [state, setState] = useState(null);
  const [handle] = useState(() => delayRender("price-page: measuring"));
  const released = useRef(false);
  const ref = useRef(keys);
  ref.current = keys;
  useEffect(() => {
    let live = true;
    Promise.all([
      albert.waitUntilDone(),
      document.fonts.load(`400 100px "${albert.fontFamily}"`),
      document.fonts.load(`500 100px "${albert.fontFamily}"`)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      const ctx = document.createElement("canvas").getContext("2d");
      const w = {};
      for (const k of ref.current) {
        const cut = k.indexOf("|");
        const wt = k.slice(0, cut);
        const s = k.slice(cut + 1);
        if (ctx) ctx.font = `${wt} 100px "${albert.fontFamily}"`;
        w[k] = ctx ? ctx.measureText(s).width / 100 : s.length * 0.5;
      }
      setState({ key, w });
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [key, handle]);
  return state && state.key === key ? state.w : null;
}
function PricePage({
  label = "Pricing",
  lines = DEFAULT_LINES,
  price = "Free.",
  note = "That’s the whole pricing page.",
  accent,
  background,
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, durationInFrames } = useVideoConfig();
  const T = durationInFrames * speed;
  const c = THEMES[theme];
  const hi = accent ?? c.accent;
  const stage = background === "transparent" ? "transparent" : background ?? c.bg;
  const rows = lines.filter((s) => s.trim().length > 0);
  const keys = [
    ...rows.map((s) => `400|${s}`),
    `500|${price}`,
    `400|${note}`,
    `400|${label}`
  ];
  const w = useWidths(keys);
  if (!w) {
    return /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, background: stage } });
  }
  const adv = (wt, s, track) => (w[`${wt}|${s}`] ?? 0) + track * Array.from(s).length;
  const portrait = H > W * 1.1;
  const unit = Math.min(W, H);
  const right = W * (portrait ? 0.92 : 0.925);
  const maxW = W * (portrait ? 0.84 : 0.6);
  const n = rows.length;
  const longest = Math.max(0.01, ...rows.map((s) => adv(400, s, TRACK_LINE)));
  const F = Math.max(
    14,
    Math.min(
      H * (portrait ? 0.42 : 0.68) / Math.max(1, n * LH),
      maxW / longest,
      unit * (portrait ? 0.08 : 0.1)
    )
  );
  const lineH = F * LH;
  const priceMax = W * (portrait ? 0.84 : 0.7);
  const Fp = Math.min(
    unit * (portrait ? 0.42 : 0.38),
    priceMax / Math.max(0.01, adv(500, price, TRACK_PRICE))
  );
  const priceH = Fp * 0.98;
  const Fs = Math.max(16, unit * 0.034);
  const Fn = Math.min(
    Math.max(16, unit * 0.044),
    maxW / Math.max(0.01, adv(400, note, -5e-3))
  );
  const labelH = Fs * 2.1;
  const noteH = note ? Fn * 1.9 : 0;
  const intro = 40;
  const tail = 44;
  const land = 22;
  const gap = n > 1 ? Math.max(4, Math.min(10, (T - intro - tail - land - 12) / (n - 1))) : 0;
  const ord = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => a * 3 % n - b * 3 % n || a - b
  );
  const exitAt = new Array(n).fill(0);
  ord.forEach((i, k) => {
    exitAt[i] = intro + k * gap;
  });
  const EXIT_LEN = 9;
  const lastExit = n > 0 ? intro + (n - 1) * gap : intro;
  const landAt = lastExit + 8;
  const presence = rows.map(
    (_, i) => interpolate(t, [exitAt[i] + 7, exitAt[i] + 18], [1, 0], {
      ...CLAMP,
      easing: EASE_IO
    })
  );
  const listH = presence.reduce((a, p) => a + p * lineH, 0);
  const grow = interpolate(t, [landAt - 6, landAt + 14], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const contentH = labelH + listH + grow * (priceH + noteH);
  const top = H / 2 - contentH / 2;
  const listTop = top + labelH;
  const labelIn = interpolate(t, [0, 16], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const lineNodes = rows.map((s, i) => {
    let rank = 0;
    for (let j = 0; j < i; j++) rank += presence[j];
    const base = listTop + rank * lineH + F * 0.93;
    const enter = interpolate(t, [3 + i * 3, 19 + i * 3], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT
    });
    const out = interpolate(t, [exitAt[i], exitAt[i] + EXIT_LEN], [0, 1], {
      ...CLAMP,
      easing: EASE_EXIT
    });
    if (out >= 1) return null;
    const lw = adv(400, s, TRACK_LINE) * F;
    const dx = out * (W - right + lw + F);
    const dy = (1 - enter) * F * 0.45;
    return /* @__PURE__ */ jsx(
      "text",
      {
        x: right,
        y: base,
        textAnchor: "end",
        fontSize: F,
        fontWeight: 400,
        letterSpacing: `${TRACK_LINE}em`,
        fill: c.ink,
        opacity: enter * interpolate(out, [0.55, 1], [1, 0], CLAMP),
        transform: `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`,
        children: s
      },
      `l${i}`
    );
  });
  const priceIn = interpolate(t, [landAt, landAt + 20], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const noteIn = interpolate(t, [landAt + 12, landAt + 30], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const priceBase = listTop + listH + Fp * 0.82;
  const noteBase = listTop + listH + priceH + Fn * 1.35;
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: stage, overflow: "hidden" }, children: /* @__PURE__ */ jsxs(
    "svg",
    {
      width: W,
      height: H,
      viewBox: `0 0 ${W} ${H}`,
      style: { position: "absolute", inset: 0 },
      fontFamily: albert.fontFamily,
      "aria-hidden": true,
      children: [
        /* @__PURE__ */ jsx(
          "text",
          {
            x: right,
            y: top + Fs,
            textAnchor: "end",
            fontSize: Fs,
            fontWeight: 400,
            fill: c.ink,
            opacity: labelIn * 0.55,
            transform: `translate(0 ${((1 - labelIn) * Fs * 0.4).toFixed(2)})`,
            children: label
          }
        ),
        lineNodes,
        priceIn > 0 ? /* @__PURE__ */ jsx(
          "text",
          {
            x: right,
            y: priceBase,
            textAnchor: "end",
            fontSize: Fp,
            fontWeight: 500,
            letterSpacing: `${TRACK_PRICE}em`,
            fill: hi,
            opacity: priceIn,
            transform: `translate(0 ${((1 - priceIn) * Fp * 0.22).toFixed(2)})`,
            children: price
          }
        ) : null,
        note && noteIn > 0 ? /* @__PURE__ */ jsx(
          "text",
          {
            x: right,
            y: noteBase,
            textAnchor: "end",
            fontSize: Fn,
            fontWeight: 400,
            letterSpacing: "-0.005em",
            fill: c.ink,
            opacity: noteIn,
            transform: `translate(0 ${((1 - noteIn) * Fn * 0.5).toFixed(2)})`,
            children: note
          }
        ) : null
      ]
    }
  ) });
}
export {
  PricePage
};
