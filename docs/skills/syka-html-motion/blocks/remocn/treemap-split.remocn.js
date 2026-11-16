/*
 * Treemap Split: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/treemap-split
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

// ../references/remocn/registry/remocn/treemap-split/index.tsx
import { useId, useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sans } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var FLUTED = ["#1d2a8f", "#2f7bff", "#ff7a3d", "#ffe2c4"];
function flutedFill(angle, accent, flute) {
  return [
    `repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0) ${flute * 0.45}px, rgba(0,0,0,0.07) ${flute * 0.9}px, rgba(255,255,255,0.05) ${flute}px)`,
    `linear-gradient(${angle}deg, ${FLUTED[0]} 0%, ${accent} 46%, ${FLUTED[2]} 84%, ${FLUTED[3]} 100%)`
  ].join(", ");
}
var DEFAULT_ITEMS = [
  { label: "Captions", value: 38 },
  { label: "Transitions", value: 16 },
  { label: "Text", value: 12 },
  { label: "Backgrounds", value: 9 },
  { label: "Shaders", value: 8 },
  { label: "Icons", value: 6 },
  { label: "Charts", value: 5 },
  { label: "UI", value: 4 },
  { label: "Effects", value: 2 }
];
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_SLIDE = Easing.bezier(0.7, 0, 0.2, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    cell: "#1A1A1D",
    edge: "rgba(255,255,255,0.06)",
    hair: "rgba(255,255,255,0.55)",
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    cell: "#E4E2DC",
    edge: "rgba(18,18,20,0.05)",
    hair: "rgba(18,18,20,0.5)",
    grain: 0.045
  }
};
var T0 = 12;
var STEP = 16;
var SPLIT = 22;
function worst(idx, vals, w, h) {
  if (idx.length === 1) {
    const a = Math.max(w / Math.max(h, 1e-6), h / Math.max(w, 1e-6));
    return vals[idx[0]] * Math.log(a) * (a > 2.2 ? 2 : 1);
  }
  const sum = idx.reduce((s, i) => s + vals[i], 0) || 1;
  const vertical = w >= h;
  let best = Number.POSITIVE_INFINITY;
  let acc = 0;
  for (let j = 0; j < idx.length - 1; j++) {
    acc += vals[idx[j]];
    const ff = acc / sum;
    const s = worst(
      idx.slice(0, j + 1),
      vals,
      vertical ? w * ff : w,
      vertical ? h : h * ff
    ) + worst(
      idx.slice(j + 1),
      vals,
      vertical ? w * (1 - ff) : w,
      vertical ? h : h * (1 - ff)
    );
    if (s < best) best = s;
  }
  return best;
}
function build(idx, vals, w, h, depth, id, stagger) {
  const start = T0 + depth * STEP + stagger;
  if (idx.length === 1) {
    return {
      id,
      leaf: idx[0],
      depth,
      vertical: true,
      f: 1,
      start,
      a: null,
      b: null
    };
  }
  const sum = idx.reduce((s, i) => s + vals[i], 0) || 1;
  const vertical = w >= h;
  let k = 1;
  let best = Number.POSITIVE_INFINITY;
  let acc = 0;
  for (let j = 0; j < idx.length - 1; j++) {
    acc += vals[idx[j]];
    const ff = acc / sum;
    const s = worst(
      idx.slice(0, j + 1),
      vals,
      vertical ? w * ff : w,
      vertical ? h : h * ff
    ) + worst(
      idx.slice(j + 1),
      vals,
      vertical ? w * (1 - ff) : w,
      vertical ? h : h * (1 - ff)
    );
    if (s < best - 1e-6) {
      best = s;
      k = j + 1;
    }
  }
  const left = idx.slice(0, k);
  const right = idx.slice(k);
  const f = left.reduce((s, i) => s + vals[i], 0) / sum;
  const aw = vertical ? w * f : w;
  const ah = vertical ? h : h * f;
  const bw = vertical ? w - aw : w;
  const bh = vertical ? h : h - ah;
  return {
    id,
    leaf: null,
    depth,
    vertical,
    f,
    start,
    a: build(left, vals, aw, ah, depth + 1, `${id}a`, stagger),
    b: build(right, vals, bw, bh, depth + 1, `${id}b`, stagger + 2)
  };
}
function lastEnd(n) {
  if (!n.a || !n.b) return 0;
  return Math.max(n.start + SPLIT, lastEnd(n.a), lastEnd(n.b));
}
function layout(n, r, t, gap, cells, lines, settle) {
  if (!n.a || !n.b || t < n.start) {
    cells.push({ key: n.id, rect: r, leaf: n.leaf, settle });
    return;
  }
  const p = (t - n.start) / SPLIT;
  const draw = interpolate(p, [0, 0.38], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const open = interpolate(p, [0.28, 1], [0, 1], {
    ...CLAMP,
    easing: EASE_SLIDE
  });
  const f = 0.5 + (n.f - 0.5) * open;
  const g = gap * open;
  const end = n.start + SPLIT;
  let ra;
  let rb;
  if (n.vertical) {
    const cut = r.x + (r.w - g) * f;
    ra = { x: r.x, y: r.y, w: cut - r.x, h: r.h };
    rb = { x: cut + g, y: r.y, w: r.x + r.w - cut - g, h: r.h };
    lines.push({
      key: n.id,
      x1: cut + g / 2,
      y1: r.y,
      x2: cut + g / 2,
      y2: r.y + r.h,
      draw,
      fade: 1 - open
    });
  } else {
    const cut = r.y + (r.h - g) * f;
    ra = { x: r.x, y: r.y, w: r.w, h: cut - r.y };
    rb = { x: r.x, y: cut + g, w: r.w, h: r.y + r.h - cut - g };
    lines.push({
      key: n.id,
      x1: r.x,
      y1: cut + g / 2,
      x2: r.x + r.w,
      y2: cut + g / 2,
      draw,
      fade: 1 - open
    });
  }
  layout(n.a, ra, t, gap, cells, lines, end);
  layout(n.b, rb, t, gap, cells, lines, end);
}
function Grain({ opacity }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      style: { position: "absolute", inset: 0, opacity },
      "aria-hidden": true,
      children: [
        /* @__PURE__ */ jsxs("filter", { id, children: [
          /* @__PURE__ */ jsx(
            "feTurbulence",
            {
              type: "fractalNoise",
              baseFrequency: "0.9",
              numOctaves: 2,
              seed: 41,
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
function TreemapSplit({
  items = DEFAULT_ITEMS,
  highlight,
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = Math.min(width / 1280, height / 720);
  const p = THEMES[theme];
  const list = useMemo(
    () => items.map((it, i) => ({ ...it, i, value: Math.max(0, it.value) })).filter((it) => it.value > 0).sort((a, b) => b.value - a.value).slice(0, 10),
    [items]
  );
  const total = list.reduce((s, x) => s + x.value, 0) || 1;
  const hl = (() => {
    if (highlight === void 0) return 0;
    const at = list.findIndex((x) => x.i === highlight);
    return at < 0 ? 0 : at;
  })();
  const mx = width * 0.07;
  const my = height * 0.1;
  const root = { x: mx, y: my, w: width - mx * 2, h: height - my * 2 };
  const gap = 8 * u;
  const radius = 6 * u;
  const tree = useMemo(
    () => build(
      list.map((_, i) => i),
      list.map((x) => x.value),
      root.w,
      root.h,
      0,
      "n",
      0
    ),
    [list, root.w, root.h]
  );
  const splitsDone = Math.max(lastEnd(tree), T0);
  const ACC = splitsDone + 8;
  const cells = [];
  const lines = [];
  layout(tree, root, t, gap, cells, lines, 0);
  const enter = interpolate(t, [0, 14], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const push = interpolate(t, [0, ACC + 50], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const scale = (0.94 + 0.06 * enter) * (0.985 + 0.015 * push);
  const fill = interpolate(t, [ACC, ACC + 18], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const preFill = interpolate(t, [ACC - 8, ACC + 2], [0, 1], CLAMP);
  const heroIn = interpolate(t, [ACC + 10, ACC + 30], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const heroLab = interpolate(t, [ACC + 18, ACC + 34], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const count = interpolate(t, [ACC + 10, ACC + 36], [0.55, 1], {
    ...CLAMP,
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  });
  const dimOthers = interpolate(t, [ACC, ACC + 20], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      AbsoluteFill,
      {
        style: {
          transform: `scale(${scale})`,
          transformOrigin: "50% 50%",
          opacity: enter
        },
        children: [
          cells.map((c) => {
            const isHl = c.leaf === hl;
            const item = c.leaf !== null ? list[c.leaf] : null;
            const pct = item ? Math.round(item.value / total * 100) : 0;
            const roomy = c.rect.w >= 120 * u && c.rect.h >= 70 * u;
            const labA = item && roomy ? interpolate(t, [c.settle - 4, c.settle + 12], [0, 1], {
              ...CLAMP,
              easing: EASE_OUT
            }) : 0;
            const smallLab = isHl ? labA * (1 - preFill) : labA;
            const heroFont = Math.min(
              136 * u,
              c.rect.h * 0.42,
              c.rect.w / (String(pct).length * 0.58 + 0.75)
            );
            const cellStyle = {
              position: "absolute",
              left: c.rect.x,
              top: c.rect.y,
              width: Math.max(0, c.rect.w),
              height: Math.max(0, c.rect.h),
              borderRadius: radius,
              background: p.cell,
              boxShadow: `inset 0 0 0 ${Math.max(1, u)}px ${p.edge}`,
              overflow: "hidden"
            };
            return /* @__PURE__ */ jsxs("div", { style: cellStyle, children: [
              isHl ? /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    inset: 0,
                    background: flutedFill(10 + 8 * push, accent, 26 * u),
                    clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)`
                  }
                }
              ) : null,
              item ? /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: 16 * u,
                    top: 14 * u,
                    display: "flex",
                    flexDirection: "column",
                    gap: 3 * u,
                    opacity: smallLab * (isHl ? 1 : 1 - 0.35 * dimOthers),
                    transform: `translateY(${(1 - labA) * 6 * u}px)`,
                    whiteSpace: "nowrap"
                  },
                  children: [
                    /* @__PURE__ */ jsx(
                      "span",
                      {
                        style: {
                          fontFamily: sans,
                          fontWeight: 500,
                          fontSize: 18 * u,
                          letterSpacing: "-0.01em",
                          color: p.fg
                        },
                        children: item.label
                      }
                    ),
                    /* @__PURE__ */ jsxs(
                      "span",
                      {
                        style: {
                          fontFamily: sans,
                          fontWeight: 400,
                          fontSize: 15 * u,
                          color: p.muted,
                          fontVariantNumeric: "tabular-nums"
                        },
                        children: [
                          pct,
                          "%"
                        ]
                      }
                    )
                  ]
                }
              ) : null,
              isHl && item ? /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: 26 * u,
                    bottom: 18 * u,
                    display: "flex",
                    flexDirection: "column",
                    whiteSpace: "nowrap"
                  },
                  children: [
                    /* @__PURE__ */ jsx(
                      "span",
                      {
                        style: {
                          fontFamily: sans,
                          fontWeight: 400,
                          fontSize: 28 * u,
                          letterSpacing: "-0.015em",
                          color: "rgba(255,255,255,0.92)",
                          opacity: heroLab,
                          transform: `translateY(${(1 - heroLab) * 8 * u}px)`,
                          marginLeft: 4 * u
                        },
                        children: item.label
                      }
                    ),
                    /* @__PURE__ */ jsxs(
                      "span",
                      {
                        style: {
                          fontFamily: sans,
                          fontWeight: 500,
                          fontSize: heroFont,
                          lineHeight: 1,
                          letterSpacing: "-0.05em",
                          color: "#FFFFFF",
                          fontVariantNumeric: "tabular-nums",
                          opacity: heroIn,
                          filter: heroIn < 0.99 ? `blur(${(1 - heroIn) * 8 * u}px)` : void 0,
                          transform: `translateY(${(1 - heroIn) * 20 * u}px)`
                        },
                        children: [
                          Math.round(pct * count),
                          /* @__PURE__ */ jsx(
                            "span",
                            {
                              style: {
                                fontSize: heroFont * 0.55,
                                letterSpacing: "-0.03em"
                              },
                              children: "%"
                            }
                          )
                        ]
                      }
                    )
                  ]
                }
              ) : null
            ] }, c.key);
          }),
          /* @__PURE__ */ jsx(
            "svg",
            {
              width,
              height,
              style: { position: "absolute", inset: 0 },
              "aria-hidden": true,
              children: lines.map((l) => {
                if (l.draw <= 0 || l.fade <= 0) return null;
                const x2 = l.x1 + (l.x2 - l.x1) * l.draw;
                const y2 = l.y1 + (l.y2 - l.y1) * l.draw;
                return /* @__PURE__ */ jsx(
                  "line",
                  {
                    x1: l.x1,
                    y1: l.y1,
                    x2,
                    y2,
                    stroke: p.hair,
                    strokeWidth: Math.max(1, 1.25 * u),
                    opacity: l.fade
                  },
                  l.key
                );
              })
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 85% 85% at 50% 50%, transparent 65%, ${p.bg} 100%)`,
          opacity: 0.5
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  TreemapSplit
};
