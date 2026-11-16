/*
 * Stat Inline: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stat-inline
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Geist
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Geist", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:GeistMono
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("GeistMono", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/stat-inline/index.tsx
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
var geist = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var mono = loadFont2("normal", { weights: ["400"], subsets: ["latin"] });
var MESH = ["#ecdcf2", "#8796ee", "#2e45b7", "#0e1645"];
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    fg: "#F4F3F0",
    label: "#8C8B91",
    stops: (a) => [MESH[0], MESH[1], a, MESH[1]],
    ground: 0.55
  },
  light: {
    bg: "#F5F4F0",
    fg: "#111113",
    label: "#76746E",
    stops: (a) => [MESH[3], MESH[2], a, "#7d8cf0"],
    ground: 0.32
  }
};
var TRACK_HERO = -0.045;
var TRACK_TEXT = -0.022;
var LINE = 1.16;
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_IO = Easing.bezier(0.72, 0, 0.18, 1);
function parse(text, value) {
  const units = [];
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    const at = raw.indexOf("{value}");
    if (at < 0) {
      units.push([{ text: raw, value: false }]);
      continue;
    }
    const segs = [];
    if (at > 0) segs.push({ text: raw.slice(0, at), value: false });
    segs.push({ text: value, value: true });
    const rest = raw.slice(at + 7);
    if (rest) segs.push({ text: rest, value: false });
    units.push(segs);
  }
  if (!units.some((u) => u.some((s) => s.value))) {
    units.unshift([{ text: value, value: true }]);
  }
  return units;
}
function useMetrics(units, value) {
  const key = `${value}${units.map((u) => u.map((s) => `${s.value ? 1 : 0}${s.text}`).join("")).join("")}`;
  const estimate = () => {
    const glyphX = [...value].map((_, i) => i * 0.56);
    return {
      key,
      seg: units.map((u) => u.map((s) => s.text.length * 0.5)),
      space: 0.24,
      glyphX,
      valueW: value.length * 0.56,
      valueTextW: value.length * 0.55
    };
  };
  const [m, setM] = useState(null);
  const [handle] = useState(() => delayRender("stat-inline: measuring"));
  const released = useRef(false);
  useEffect(() => {
    let live = true;
    const f400 = `400 100px "${geist.fontFamily}"`;
    const f500 = `500 100px "${geist.fontFamily}"`;
    Promise.all([
      geist.waitUntilDone(),
      document.fonts.load(f400),
      document.fonts.load(f500)
    ]).catch(() => void 0).then(() => {
      if (!live) return;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      const c = ctx;
      const [v, ...rest] = key.split("");
      const list = rest.join("").split("").map(
        (u) => u.split("").map((s) => ({
          value: s[0] === "1",
          text: s.slice(1)
        }))
      );
      const width = (s, font, track) => {
        ctx.font = font;
        c.letterSpacing = `${track * 100}px`;
        return ctx.measureText(s).width / 100;
      };
      const chars = [...v];
      const glyphX = chars.map(
        (_, i) => i === 0 ? 0 : width(chars.slice(0, i).join(""), f500, TRACK_HERO)
      );
      const valueW = width(v, f500, TRACK_HERO) - TRACK_HERO;
      const valueTextW = width(v, f500, TRACK_TEXT) - TRACK_TEXT;
      const seg = list.map(
        (u) => u.map(
          (s) => s.value ? valueTextW : width(s.text, f400, TRACK_TEXT) - TRACK_TEXT
        )
      );
      const space = width(" ", f400, 0);
      setM({ key, seg, space, glyphX, valueW, valueTextW });
      if (!released.current) {
        released.current = true;
        continueRender(handle);
      }
    });
    return () => {
      live = false;
    };
  }, [key, handle]);
  return m && m.key === key ? m : estimate();
}
function balance(w, space, lines) {
  const n = w.length;
  const rowW = (a, b) => {
    let s = 0;
    for (let i2 = a; i2 < b; i2++) s += w[i2] + (i2 > a ? space : 0);
    return s;
  };
  const best = [];
  const cut = [];
  for (let k = 0; k <= lines; k++) {
    best.push(new Array(n + 1).fill(Number.POSITIVE_INFINITY));
    cut.push(new Array(n + 1).fill(0));
  }
  best[0][0] = 0;
  for (let k = 1; k <= lines; k++) {
    for (let i2 = 1; i2 <= n; i2++) {
      for (let j = k - 1; j < i2; j++) {
        const v = Math.max(best[k - 1][j], rowW(j, i2));
        if (v < best[k][i2]) {
          best[k][i2] = v;
          cut[k][i2] = j;
        }
      }
    }
  }
  const rows = [];
  let i = n;
  for (let k = lines; k >= 1; k--) {
    const j = cut[k][i];
    rows.unshift([j, i]);
    i = j;
  }
  return { rows, widest: best[lines][n], rowW };
}
function StatInline({
  value = "12,480",
  text = "Builders shipped {value} launch videos with remocn this year.",
  label = "Launch videos shipped",
  align = "left",
  accent = "#3B5BFD",
  background,
  speed = 1,
  theme = "dark"
}) {
  const frame = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const t = THEMES[theme];
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const units = parse(text, value);
  const m = useMetrics(units, value);
  const unitW = m.seg.map((s) => s.reduce((a, b) => a + b, 0));
  const valueUnit = units.findIndex((u) => u.some((s) => s.value));
  const portrait = H > W * 1.1;
  const boxW = W * (portrait ? 0.84 : 0.8);
  const maxFs = Math.min(
    H * (units.length <= 3 ? 0.2 : 0.13),
    W * (portrait ? 0.11 : 0.09)
  );
  let pick = balance(unitW, m.space, 1);
  let fs = 0;
  for (let n = 1; n <= Math.min(7, units.length); n++) {
    const b = balance(unitW, m.space, n);
    const f = Math.min(maxFs, boxW / b.widest, H * 0.64 / (n * LINE));
    if (f > fs * 1.04) {
      fs = f;
      pick = b;
    }
  }
  const rows = pick.rows;
  const blockW = pick.widest * fs;
  const blockH = (rows.length - 1) * LINE * fs + 0.72 * fs;
  const blockTop = H / 2 - blockH / 2;
  const blockLeft = (W - blockW) / 2;
  const placed = units.map(() => ({ x: 0, y: 0, row: 0 }));
  rows.forEach(([a, b], r) => {
    const rw = pick.rowW(a, b) * fs;
    let x = align === "center" ? (W - rw) / 2 : blockLeft;
    const y = blockTop + 0.72 * fs + r * LINE * fs;
    for (let i = a; i < b; i++) {
      placed[i] = { x, y, row: r };
      x += (unitW[i] + m.space) * fs;
    }
  });
  const vRow = placed[valueUnit]?.row ?? 0;
  const vSegIndex = units[valueUnit].findIndex((s) => s.value);
  const slotX = placed[valueUnit].x + m.seg[valueUnit].slice(0, vSegIndex).reduce((a, b) => a + b, 0) * fs;
  const slotY = placed[valueUnit].y;
  const heroFs = Math.min(
    H * (portrait ? 0.24 : 0.42),
    W * (portrait ? 0.86 : 0.8) / m.valueW
  );
  const labelFs = label ? Math.max(14, Math.min(W, H) * 0.03) : 0;
  const labelGap = heroFs * 0.24 + labelFs * 1.1;
  const heroBase = H / 2 + 0.72 * heroFs / 2 - (label ? labelGap : 0) / 2;
  const heroX = (W - m.valueW * heroFs) / 2;
  const MOVE = 52;
  const MOVE_LEN = 28;
  const mv = interpolate(frame, [MOVE, MOVE + MOVE_LEN], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const ratio = m.valueTextW / m.valueW;
  const chars = [...value];
  const B = heroFs;
  const k = (fs / heroFs) ** mv;
  const ox = heroX + (slotX - heroX) * mv;
  const oy = heroBase + (slotY - heroBase) * mv;
  const spread = 1 + (ratio - 1) * mv;
  const glyphRise = (i) => interpolate(frame, [i * 2, i * 2 + 20], [1, 0], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const labelIn = interpolate(frame, [12, 28], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const labelOut = interpolate(frame, [MOVE - 2, MOVE + 8], [1, 0], {
    ...CLAMP,
    easing: Easing.bezier(0.55, 0, 1, 0.45)
  });
  const orderOf = (i) => {
    const p = placed[i];
    const dRow = Math.abs(p.row - vRow);
    const dx = Math.abs(p.x - slotX) / Math.max(1, fs * 3);
    return dRow * 1.5 + dx;
  };
  const wordRise = (i) => {
    const s = MOVE + 17 + orderOf(i) * 2.5;
    return interpolate(frame, [s, s + 18], [1, 0], {
      ...CLAMP,
      easing: EASE_OUT
    });
  };
  const groundIn = interpolate(frame, [0, 30], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const groundSettle = 1 - 0.45 * mv;
  const drift = interpolate(frame, [0, 130], [0, 1], CLAMP);
  const ground = [
    `radial-gradient(60% 55% at ${30 + drift * 6}% ${108 - drift * 4}%, color-mix(in oklab, ${MESH[2]} 70%, transparent) 0%, transparent 70%)`,
    `radial-gradient(45% 40% at ${78 - drift * 5}% ${100 - drift * 3}%, color-mix(in oklab, ${MESH[1]} 45%, transparent) 0%, transparent 72%)`,
    `radial-gradient(40% 35% at ${52 + drift * 3}% 112%, color-mix(in oklab, ${accent} 55%, transparent) 0%, transparent 75%)`
  ].join(", ");
  const stops = t.stops(accent);
  const vw = m.valueW;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: background ?? t.bg }, children: [
    background === "transparent" ? null : /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          backgroundImage: ground,
          opacity: t.ground * groundIn * groundSettle
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width: W,
        height: H,
        viewBox: `0 0 ${W} ${H}`,
        style: { position: "absolute", inset: 0 },
        "aria-hidden": true,
        children: [
          /* @__PURE__ */ jsxs("defs", { children: [
            /* @__PURE__ */ jsxs(
              "linearGradient",
              {
                id: `${id}-fill`,
                gradientUnits: "userSpaceOnUse",
                x1: 0,
                y1: -0.78 * B,
                x2: vw * B,
                y2: 0.1 * B,
                children: [
                  /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: stops[0] }),
                  /* @__PURE__ */ jsx("stop", { offset: 0.32 + 0.06 * drift, stopColor: stops[1] }),
                  /* @__PURE__ */ jsx("stop", { offset: 0.7 + 0.04 * drift, stopColor: stops[2] }),
                  /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: stops[3] })
                ]
              }
            ),
            chars.map((c, i) => /* @__PURE__ */ jsx(
              "clipPath",
              {
                id: `${id}-g${i}`,
                clipPathUnits: "userSpaceOnUse",
                children: /* @__PURE__ */ jsx(
                  "rect",
                  {
                    x: (m.glyphX[i] * spread - 0.1) * B,
                    y: -0.86 * B,
                    width: ((m.glyphX[i + 1] ?? vw) - m.glyphX[i] + 0.2) * B,
                    height: 1.12 * B
                  }
                )
              },
              `${c}-${i}`
            ))
          ] }),
          /* @__PURE__ */ jsx("g", { transform: `translate(${ox} ${oy}) scale(${k})`, children: chars.map((c, i) => /* @__PURE__ */ jsx("g", { clipPath: `url(#${id}-g${i})`, children: /* @__PURE__ */ jsx(
            "text",
            {
              x: m.glyphX[i] * spread * B,
              y: glyphRise(i) * 1.05 * B,
              fontSize: B,
              fill: `url(#${id}-fill)`,
              style: { fontFamily: geist.fontFamily, fontWeight: 500 },
              children: c
            }
          ) }, `${c}-${i}`)) }),
          label ? /* @__PURE__ */ jsx(
            "text",
            {
              x: W / 2,
              y: heroBase + labelGap + (1 - labelIn) * labelFs * 0.6,
              fontSize: labelFs,
              fill: t.label,
              opacity: labelIn * labelOut,
              textAnchor: "middle",
              style: {
                fontFamily: mono.fontFamily,
                fontWeight: 400,
                letterSpacing: "0.08em",
                textTransform: "uppercase"
              },
              children: label
            }
          ) : null,
          units.map((u, i) => {
            const p = placed[i];
            const r = wordRise(i);
            let x = p.x;
            return /* @__PURE__ */ jsxs("g", { children: [
              /* @__PURE__ */ jsx("clipPath", { id: `${id}-w${i}`, clipPathUnits: "userSpaceOnUse", children: /* @__PURE__ */ jsx(
                "rect",
                {
                  x: p.x - fs * 0.1,
                  y: p.y - fs * 0.98,
                  width: (unitW[i] + 0.2) * fs,
                  height: fs * 1.3
                }
              ) }),
              /* @__PURE__ */ jsx("g", { clipPath: `url(#${id}-w${i})`, children: u.map((s, j) => {
                const sx = x;
                x += m.seg[i][j] * fs;
                if (s.value) return null;
                return /* @__PURE__ */ jsx(
                  "text",
                  {
                    x: sx,
                    y: p.y + r * fs * 1.05,
                    fontSize: fs,
                    fill: t.fg,
                    style: {
                      fontFamily: geist.fontFamily,
                      fontWeight: 400,
                      letterSpacing: `${TRACK_TEXT}em`
                    },
                    children: s.text
                  },
                  j
                );
              }) })
            ] }, i);
          })
        ]
      }
    )
  ] });
}
export {
  StatInline
};
