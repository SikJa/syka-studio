/*
 * Hex Fill: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/hex-fill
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

// ../references/remocn/registry/remocn/hex-fill/index.tsx
import { useId, useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: brico } = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var AURORA = {
  bg: "#03050b",
  c: ["#a0f0c8", "#3fb5a3", "#5147b6", "#b25c9c"]
};
var FILL0 = 14;
var FILL_LEN = 70;
var RING_LAG = 1.2;
var CELL = 0.88;
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var THEMES = {
  dark: {
    bg: AURORA.bg,
    fg: "#F1F3F2",
    muted: "#8A8F99",
    hair: "rgba(255,255,255,0.26)",
    stops: [AURORA.c[0], AURORA.c[1], AURORA.c[2], AURORA.c[3]],
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    hair: "rgba(18,18,20,0.24)",
    stops: ["#52c7a4", AURORA.c[1], AURORA.c[2], AURORA.c[3]],
    grain: 0.045
  }
};
function buildCells(rings) {
  const out = [];
  for (let q = -rings; q <= rings; q++) {
    for (let r = -rings; r <= rings; r++) {
      const s = -q - r;
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
      if (ring > rings) continue;
      const x = Math.sqrt(3) * (q + r / 2);
      const y = 1.5 * r;
      let ang = ring === 0 ? -1 : Math.atan2(x, -y);
      if (ring > 0 && ang < -1e-6) ang += Math.PI * 2;
      out.push({ q, r, x, y, ring, ang: ring === 0 ? 0 : ang / (Math.PI * 2) });
    }
  }
  out.sort((a, b) => a.ang - b.ang || a.ring - b.ring);
  return out;
}
var NB = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, -1],
  [-1, 1]
];
function pickFill(cells, F) {
  const index = /* @__PURE__ */ new Map();
  cells.forEach((c, i) => {
    index.set(`${c.q},${c.r}`, i);
  });
  const nbs = cells.map(
    (c) => NB.map(([dq, dr]) => index.get(`${c.q + dq},${c.r + dr}`)).filter(
      (v) => v !== void 0
    )
  );
  const on = cells.map((_, i) => i < F);
  const score = (i) => nbs[i].reduce((sum, j) => sum + (on[j] ? 1 : 0), 0) / nbs[i].length;
  for (let it = 0; it < 40; it++) {
    let worst = -1;
    let best = -1;
    for (let i = 1; i < cells.length; i++) {
      if (on[i] && (worst < 0 || score(i) < score(worst))) worst = i;
      if (!on[i] && (best < 0 || score(i) > score(best))) best = i;
    }
    if (worst < 0 || best < 0 || score(best) - score(worst) < 0.34) break;
    on[worst] = false;
    on[best] = true;
  }
  const chosen = cells.filter((_, i) => on[i]);
  const rest = cells.filter((_, i) => !on[i]);
  return [...chosen, ...rest];
}
function hexPath(cx, cy, r) {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 3 * i - Math.PI / 2;
    d += `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  }
  return `${d}Z`;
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
              seed: 53,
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
function HexFill({
  value = 86,
  label = "of renders served from cache",
  rings = 7,
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width / 1280, height / 720);
  const p = THEMES[theme];
  const N = Math.max(3, Math.min(10, Math.round(rings)));
  const pct = Math.max(0, Math.min(100, value));
  const all = useMemo(() => buildCells(N), [N]);
  const F = Math.round(pct / 100 * all.length);
  const cells = useMemo(() => pickFill(all, F), [all, F]);
  const heroSize = 168 * u;
  const pctSize = heroSize * 0.55;
  const labelSize = 24 * u;
  const digits = String(Math.round(pct)).length;
  const heroW = digits * 0.6 * heroSize + 0.62 * pctSize;
  const labelMax = 300 * u;
  const labelW = Math.min(labelMax, label.length * 0.5 * labelSize) + 22 * u;
  const textW = Math.max(heroW, labelW);
  const gap = 80 * u;
  const gridH = 3 * N + 2;
  const gridWUnits = (2 * N + 1) * Math.sqrt(3);
  const s = Math.min(
    height * 0.74 / gridH,
    (width * 0.86 - gap - textW) / gridWUnits
  );
  const gridW = gridWUnits * s;
  const left = (width - (gridW + gap + textW)) / 2;
  const gcx = left + gridW / 2;
  const gcy = height / 2;
  const textX = left + gridW + gap;
  const angMax = F > 0 ? cells[F - 1].ang : 1;
  const fillAt = (i) => {
    const k = Math.min(1, cells[i].ang / Math.max(1e-3, angMax));
    return FILL0 + FILL_LEN * Math.acos(1 - 2 * k) / Math.PI + cells[i].ring * RING_LAG;
  };
  let fillEnd = FILL0;
  let filled = 0;
  for (let i = 0; i < F; i++) {
    const at = fillAt(i);
    fillEnd = Math.max(fillEnd, at);
    if (t >= at) filled++;
  }
  const shown = F > 0 ? Math.round(pct * filled / F) : 0;
  const push = interpolate(t, [0, fillEnd + 40], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const camScale = 0.985 + 0.025 * push;
  const textIn = interpolate(t, [4, 22], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const labelIn = interpolate(t, [10, 28], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const done = interpolate(t, [fillEnd + 2, fillEnd + 18], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const hexR = s * CELL;
  const gradId = `hf${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const gR = gridH * s / 2;
  const drift = interpolate(t, [0, fillEnd + 40], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const sw = Math.max(1, 1.1 * u);
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(
      AbsoluteFill,
      {
        style: {
          transform: `scale(${camScale})`,
          transformOrigin: "50% 50%"
        },
        children: [
          /* @__PURE__ */ jsxs(
            "svg",
            {
              width,
              height,
              style: { position: "absolute", inset: 0 },
              "aria-hidden": true,
              children: [
                /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
                  "linearGradient",
                  {
                    id: gradId,
                    gradientUnits: "userSpaceOnUse",
                    x1: gcx - gR * (0.9 - 0.15 * drift),
                    y1: gcy - gR,
                    x2: gcx + gR * (0.9 + 0.15 * drift),
                    y2: gcy + gR,
                    children: [
                      /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.stops[0] }),
                      /* @__PURE__ */ jsx("stop", { offset: "0.36", stopColor: p.stops[1] }),
                      /* @__PURE__ */ jsx("stop", { offset: "0.74", stopColor: p.stops[2] }),
                      /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: p.stops[3] })
                    ]
                  }
                ) }),
                cells.map((c, i) => {
                  const x = gcx + c.x * s;
                  const y = gcy + c.y * s;
                  const ringIn = interpolate(
                    t,
                    [c.ring * 1.4, c.ring * 1.4 + 10],
                    [0, 1],
                    {
                      ...CLAMP,
                      easing: EASE_OUT
                    }
                  );
                  const isFill = i < F;
                  const local = isFill ? t - fillAt(i) : -1;
                  const pop = local >= 0 ? spring({
                    frame: local,
                    fps,
                    config: { damping: 13, stiffness: 240, mass: 0.6 }
                  }) : 0;
                  const outlineA = isFill ? ringIn : ringIn * (1 - 0.2 * done);
                  return /* @__PURE__ */ jsxs("g", { children: [
                    /* @__PURE__ */ jsx(
                      "path",
                      {
                        d: hexPath(x, y, hexR * (0.94 + 0.06 * ringIn)),
                        fill: "none",
                        stroke: p.hair,
                        strokeWidth: sw,
                        opacity: local >= 0 ? outlineA * (1 - Math.min(1, local / 4)) : outlineA
                      }
                    ),
                    local >= 0 ? /* @__PURE__ */ jsx(
                      "path",
                      {
                        d: hexPath(x, y, hexR * (0.55 + 0.45 * pop)),
                        fill: `url(#${gradId})`
                      }
                    ) : null
                  ] }, `${c.x.toFixed(2)}_${c.y.toFixed(2)}`);
                })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                left: textX,
                top: gcy,
                transform: "translateY(-50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 18 * u
              },
              children: [
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: {
                      fontFamily: brico,
                      fontWeight: 300,
                      fontSize: heroSize,
                      lineHeight: 0.9,
                      letterSpacing: "-0.05em",
                      color: p.fg,
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap",
                      opacity: textIn,
                      transform: `translateY(${(1 - textIn) * 14 * u}px)`
                    },
                    children: [
                      shown,
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          style: {
                            fontSize: pctSize,
                            letterSpacing: "-0.02em",
                            marginLeft: 6 * u,
                            color: p.muted
                          },
                          children: "%"
                        }
                      )
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12 * u,
                      marginLeft: 6 * u,
                      maxWidth: labelMax + 22 * u,
                      opacity: labelIn,
                      transform: `translateY(${(1 - labelIn) * 8 * u}px)`
                    },
                    children: [
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          style: {
                            width: 10 * u,
                            height: 10 * u,
                            borderRadius: "50%",
                            background: accent,
                            flexShrink: 0,
                            marginTop: labelSize * 0.42
                          }
                        }
                      ),
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          style: {
                            fontFamily: brico,
                            fontWeight: 400,
                            fontSize: labelSize,
                            lineHeight: 1.3,
                            letterSpacing: "-0.01em",
                            color: p.muted,
                            textWrap: "balance"
                          },
                          children: label
                        }
                      )
                    ]
                  }
                )
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 85% 85% at 50% 50%, transparent 64%, ${p.bg} 100%)`,
          opacity: 0.5
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  HexFill
};
