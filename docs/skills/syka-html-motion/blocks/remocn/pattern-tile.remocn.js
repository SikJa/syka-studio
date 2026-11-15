/*
 * Pattern Tile: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pattern-tile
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

// ../references/remocn/registry/remocn/pattern-tile/index.tsx
import { useId } from "react";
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
var COLS = 12;
var ROWS = 6;
var HERO = [4, 2];
var MIRROR_X = 6;
var ROT = [32, 43, 54];
var ROT_LEN = 11;
var MIRROR = [68, 92];
var SLIDE_H = [98, 116];
var SLIDE_V = [116, 134];
var FOCUS = 140;
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var EASE_TURN = Easing.bezier(0.55, 0, 0.2, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    key: "rgba(255,255,255,0.04)",
    surface: "#141416",
    disc: "#E6E5E1",
    bar: "#8E8C88",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    edge: "rgba(255,255,255,0.16)",
    dim: 0.6,
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    key: "rgba(255,255,255,0.85)",
    surface: "#EAE8E2",
    disc: "#18181A",
    bar: "#8A8882",
    fg: "#121214",
    muted: "#6E6C67",
    edge: "rgba(18,18,20,0.18)",
    dim: 0.55,
    grain: 0.045
  }
};
function Grain({ opacity }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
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
              seed: 23,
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
function pie(r, a, bleed) {
  if (a >= Math.PI / 2 - 1e-6) {
    const b = bleed.toFixed(3);
    const rr = r.toFixed(3);
    return `M-${b} -${b} L${rr} -${b} L${rr} 0 A${rr} ${rr} 0 0 1 0 ${rr} L-${b} ${rr} Z`;
  }
  const ex = r * Math.cos(a);
  const ey = r * Math.sin(a);
  return `M0 0 L${r.toFixed(3)} 0 A${r.toFixed(3)} ${r.toFixed(3)} 0 0 1 ${ex.toFixed(3)} ${ey.toFixed(3)} Z`;
}
function Motif({
  T,
  look,
  sweep,
  grow,
  bleed,
  part = "both"
}) {
  return /* @__PURE__ */ jsxs("g", { opacity: look.motif, children: [
    sweep > 0 && part !== "bar" ? /* @__PURE__ */ jsx(
      "path",
      {
        d: pie(0.6 * T, Math.PI / 2 * Math.min(1, sweep), bleed),
        fill: look.disc
      }
    ) : null,
    grow > 0 && part !== "disc" ? /* @__PURE__ */ jsx(
      "rect",
      {
        x: 0.72 * T,
        y: 0.12 * T,
        width: 0.16 * T,
        height: 0.5 * T * grow,
        fill: look.bar
      }
    ) : null
  ] });
}
function GroupView({
  group,
  T,
  surface,
  look,
  bleed,
  field,
  maskId
}) {
  const box = {
    x: -COLS * T,
    y: -ROWS * T,
    width: COLS * T * 3,
    height: ROWS * T * 3
  };
  const white = { disc: "#FFFFFF", bar: "#FFFFFF", motif: 1 };
  return /* @__PURE__ */ jsxs("g", { children: [
    /* @__PURE__ */ jsxs("g", { transform: group.tf || void 0, children: [
      group.tiles.map((tile) => /* @__PURE__ */ jsx(
        "rect",
        {
          transform: tile.tf,
          x: 0,
          y: 0,
          width: T,
          height: T,
          fill: surface,
          stroke: surface,
          strokeWidth: 0.8
        },
        `s${tile.key}`
      )),
      group.tiles.map((tile) => /* @__PURE__ */ jsx("g", { transform: tile.tf, children: /* @__PURE__ */ jsx(
        Motif,
        {
          T,
          look,
          sweep: tile.sweep,
          grow: tile.grow,
          bleed,
          part: "bar"
        }
      ) }, `b${tile.key}`))
    ] }),
    /* @__PURE__ */ jsx("mask", { id: maskId, maskUnits: "userSpaceOnUse", ...box, children: /* @__PURE__ */ jsx("g", { transform: group.tf || void 0, children: group.tiles.map((tile) => /* @__PURE__ */ jsx("g", { transform: tile.tf, children: /* @__PURE__ */ jsx(
      Motif,
      {
        T,
        look: white,
        sweep: tile.sweep,
        grow: tile.grow,
        bleed,
        part: "disc"
      }
    ) }, `m${tile.key}`)) }) }),
    /* @__PURE__ */ jsx(
      "rect",
      {
        ...box,
        fill: field,
        mask: `url(#${maskId})`,
        opacity: look.motif
      }
    )
  ] });
}
function PatternTile({
  steps = ["tile", "rotate 90°", "mirror", "translate"],
  unit = "tiles",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const u = H / 720;
  const c = THEMES[theme];
  const labelF = 18 * u;
  const labelGap = 30 * u;
  const T = Math.min(W * 0.84 / COLS, H * 0.66 / ROWS);
  const gridW = T * COLS;
  const gridH = T * ROWS;
  const blockTop = (H - (gridH + labelGap + labelF)) / 2;
  const pcx = W / 2;
  const pcy = blockTop + gridH / 2;
  const camAt = (k, v) => interpolate(t, k, v, { ...CLAMP, easing: EASE_IO });
  const camK = [24, 64, 66, 94, 96, 124];
  const logS = camAt(camK, [
    Math.log(2.8),
    Math.log(2.05),
    Math.log(2.05),
    Math.log(1.45),
    Math.log(1.45),
    0
  ]);
  const S = Math.exp(logS);
  const camX = camAt(camK, [4.5, 5, 5, 6, 6, 6]);
  const camY = camAt(camK, [2.5, 3, 3, 3, 3, 3]);
  const appear = interpolate(t, [0, 12], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const sweep = interpolate(t, [6, 24], [0, 1], { ...CLAMP, easing: EASE_IO });
  const grow = interpolate(t, [14, 28], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const edgeDraw = interpolate(t, [0, 22], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const edgeFade = interpolate(t, [28, 44], [1, 0], CLAMP);
  const rotP = ROT.map(
    (s) => interpolate(t, [s, s + ROT_LEN], [0, 1], { ...CLAMP, easing: EASE_TURN })
  );
  const flip = interpolate(t, MIRROR, [1, -1], { ...CLAMP, easing: EASE_IO });
  const slideH = interpolate(t, SLIDE_H, [0, 1], { ...CLAMP, easing: EASE_IO });
  const slideV = interpolate(t, SLIDE_V, [0, 1], { ...CLAMP, easing: EASE_IO });
  const focus = interpolate(t, [FOCUS, FOCUS + 16], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const look = {
    disc: c.disc,
    bar: c.bar,
    motif: 1 - (1 - c.dim) * focus
  };
  const heroTf = `translate(${HERO[0] * T} ${HERO[1] * T})`;
  const rotTf = (angle) => `${heroTf} rotate(${angle.toFixed(3)} ${T} ${T})`;
  const mirTf = (sx) => `translate(${MIRROR_X * T} 0) scale(${sx.toFixed(4)} 1) translate(${-MIRROR_X * T} 0)`;
  const tile = (key, tf, sw = 1, gr = 1) => ({
    key,
    tf,
    sweep: sw,
    grow: gr
  });
  const rosette = (prefix, pre = "") => [0, 90, 180, 270].map(
    (ang) => tile(`${prefix}${ang}`, `${pre} ${rotTf(ang)}`.trim())
  );
  const blockTiles = (prefix, pre = "") => [
    ...rosette(`${prefix}a`, pre),
    ...rosette(`${prefix}m`, `${pre} ${mirTf(-1)}`.trim())
  ];
  const still = [tile("hero", rotTf(0), sweep, grow)];
  const under = [];
  const over = [];
  rotP.forEach((p, k) => {
    if (p >= 1) still.push(tile(`r${k}`, rotTf(90 * (k + 1))));
    else if (p > 0)
      over.push({
        key: `rot${k}`,
        tf: "",
        tiles: [tile(`r${k}`, rotTf(90 * k + 90 * p))]
      });
  });
  if (t >= MIRROR[1]) still.push(...rosette("m", mirTf(-1)));
  else if (t >= MIRROR[0])
    under.push({ key: "mir", tf: mirTf(flip), tiles: rosette("m") });
  for (const dx of [-4, 4]) {
    if (t >= SLIDE_H[1])
      still.push(...blockTiles(`h${dx}`, `translate(${dx * T} 0)`));
    else if (t >= SLIDE_H[0])
      over.push({
        key: `h${dx}`,
        tf: `translate(${(dx * T * slideH).toFixed(3)} 0)`,
        tiles: blockTiles(`h${dx}`)
      });
  }
  for (const dy of [-2, 2]) {
    for (const dx of [-4, 0, 4]) {
      const pre = `translate(${dx * T} 0)`;
      if (t >= SLIDE_V[1])
        still.push(
          ...blockTiles(`v${dx}${dy}`, `translate(${dx * T} ${dy * T})`)
        );
      else if (t >= SLIDE_V[0])
        over.push({
          key: `v${dx}${dy}`,
          tf: `translate(0 ${(dy * T * slideV).toFixed(3)})`,
          tiles: blockTiles(`v${dx}${dy}`, pre)
        });
    }
  }
  const stillGroup = { key: "still", tf: "", tiles: still };
  const heroLook = { disc: c.fg, bar: c.fg, motif: 1 };
  const gid = `pt${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const field = `url(#${gid}f)`;
  const fdx = Math.sin(t / 48) * 0.35 * T;
  const pivotO = interpolate(t, [ROT[0] - 4, ROT[0] + 2], [0, 1], CLAMP) * interpolate(t, [ROT[2] + ROT_LEN, ROT[2] + ROT_LEN + 8], [1, 0], CLAMP);
  const axisO = interpolate(t, [MIRROR[0] - 4, MIRROR[0] + 4], [0, 1], CLAMP) * interpolate(t, [MIRROR[1], MIRROR[1] + 8], [1, 0], CLAMP);
  const axisGrow = interpolate(t, [MIRROR[0] - 4, MIRROR[0] + 8], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const tiles = t < ROT[0] + ROT_LEN ? 1 : t < ROT[1] + ROT_LEN ? 2 : t < ROT[2] + ROT_LEN ? 3 : t < MIRROR[1] ? 4 : t < SLIDE_H[1] ? 8 : t < SLIDE_V[1] ? 24 : 72;
  const phase = t < ROT[0] ? 0 : t < MIRROR[0] - 2 ? 1 : t < SLIDE_H[0] - 2 ? 2 : 3;
  const allDone = t >= FOCUS;
  const tx = pcx - camX * T * S;
  const ty = pcy - camY * T * S;
  const edgeLen = 4 * T;
  const labelIn = interpolate(t, [4, 18], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: c.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 70% 80% at 45% 35%, ${c.key}, transparent 70%)`
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "svg",
      {
        width: W,
        height: H,
        style: { position: "absolute", inset: 0 },
        "aria-hidden": true,
        children: /* @__PURE__ */ jsxs(
          "g",
          {
            transform: `translate(${tx.toFixed(3)} ${ty.toFixed(3)}) scale(${S.toFixed(5)})`,
            opacity: appear,
            children: [
              /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
                "linearGradient",
                {
                  id: `${gid}f`,
                  gradientUnits: "userSpaceOnUse",
                  x1: fdx,
                  y1: 0,
                  x2: COLS * T + fdx,
                  y2: ROWS * T,
                  children: [
                    /* @__PURE__ */ jsx("stop", { offset: 0.04, stopColor: FLUTED[0] }),
                    /* @__PURE__ */ jsx("stop", { offset: 0.36, stopColor: FLUTED[1] }),
                    /* @__PURE__ */ jsx("stop", { offset: 0.68, stopColor: FLUTED[2] }),
                    /* @__PURE__ */ jsx("stop", { offset: 0.96, stopColor: FLUTED[3] })
                  ]
                }
              ) }),
              under.map((g) => /* @__PURE__ */ jsx(
                GroupView,
                {
                  group: g,
                  T,
                  surface: c.surface,
                  bleed: 0.6 / S,
                  look,
                  field,
                  maskId: `${gid}${g.key}`
                },
                g.key
              )),
              /* @__PURE__ */ jsx(
                GroupView,
                {
                  group: stillGroup,
                  T,
                  surface: c.surface,
                  look,
                  bleed: 0.6 / S,
                  field,
                  maskId: `${gid}still`
                }
              ),
              over.map((g) => /* @__PURE__ */ jsx(
                GroupView,
                {
                  group: g,
                  T,
                  surface: c.surface,
                  bleed: 0.6 / S,
                  look,
                  field,
                  maskId: `${gid}${g.key}`
                },
                g.key
              )),
              focus > 0 ? /* @__PURE__ */ jsx("g", { transform: heroTf, opacity: focus, children: /* @__PURE__ */ jsx(Motif, { T, look: heroLook, sweep: 1, grow: 1, bleed: 0 }) }) : null,
              pivotO > 0 ? /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: (HERO[0] + 1) * T,
                  cy: (HERO[1] + 1) * T,
                  r: 5 * u / S,
                  fill: accent,
                  opacity: pivotO
                }
              ) : null,
              axisO > 0 ? /* @__PURE__ */ jsx(
                "rect",
                {
                  x: MIRROR_X * T - 0.75 * u / S,
                  y: (HERO[1] + 1) * T - 1.25 * T * axisGrow,
                  width: 1.5 * u / S,
                  height: 2.5 * T * axisGrow,
                  fill: accent,
                  opacity: axisO
                }
              ) : null,
              edgeFade > 0 ? /* @__PURE__ */ jsx(
                "rect",
                {
                  x: HERO[0] * T,
                  y: HERO[1] * T,
                  width: T,
                  height: T,
                  fill: "none",
                  stroke: c.edge,
                  strokeWidth: 1.2 / S,
                  strokeDasharray: `${edgeLen * edgeDraw} ${edgeLen}`,
                  opacity: edgeFade
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: pcx - gridW / 2,
          width: gridW,
          top: blockTop + gridH + labelGap,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: sans,
          fontWeight: 500,
          fontSize: labelF,
          lineHeight: 1,
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
          opacity: labelIn
        },
        children: [
          /* @__PURE__ */ jsx("div", { style: { display: "flex", alignItems: "center", gap: 14 * u }, children: steps.map((s, i) => {
            const active = i === phase && !allDone;
            const done = i < phase || allDone;
            return /* @__PURE__ */ jsxs(
              "div",
              {
                style: { display: "flex", alignItems: "center", gap: 14 * u },
                children: [
                  i > 0 ? /* @__PURE__ */ jsx("span", { style: { color: c.muted, opacity: 0.5 }, children: "→" }) : null,
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        color: active ? c.fg : c.muted,
                        opacity: active || done ? 1 : 0.45
                      },
                      children: s
                    }
                  )
                ]
              },
              s
            );
          }) }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: 10 * u,
                color: c.fg,
                fontWeight: 500,
                fontVariantNumeric: "tabular-nums"
              },
              children: [
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      width: 10 * u,
                      height: 10 * u,
                      background: accent,
                      opacity: focus
                    }
                  }
                ),
                /* @__PURE__ */ jsxs("span", { children: [
                  tiles,
                  " ",
                  /* @__PURE__ */ jsx("span", { style: { color: c.muted, fontWeight: 400 }, children: tiles === 1 ? unit.replace(/s$/, "") : unit })
                ] })
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: c.grain })
  ] });
}
export {
  PatternTile
};
