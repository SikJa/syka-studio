/*
 * Abacus Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/abacus-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Geist
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Geist", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/abacus-count/index.tsx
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
var { fontFamily: geist } = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var RISE = {
  bg: "#030306",
  c: ["#fff1e2", "#ff8a3d", "#a3301a", "#2a0d0a"]
};
var BEADS = 9;
var START = 16;
var TICK = 5;
var CARRY_DELAY = 3;
var MID = [0.37, 0.58, 0.46, 0.63, 0.52];
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var BEAD_SPRING = { damping: 14, stiffness: 260, mass: 0.55 };
var THEMES = {
  dark: {
    bg: RISE.bg,
    fg: "#F3F2EF",
    muted: "#8B8A90",
    faint: "#2A2A30",
    bead: "#2E2E34",
    ground: 0.26,
    stops: [RISE.c[0], "#ffb47a", RISE.c[1], "#d4522a"],
    rod: "rgba(255,255,255,0.24)",
    post: "rgba(255,255,255,0.32)",
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    fg: "#121214",
    muted: "#6E6C67",
    faint: "#DAD8D2",
    bead: "#D6D4CE",
    ground: 0,
    stops: ["#ffb47a", RISE.c[1], "#d4522a", RISE.c[2]],
    rod: "rgba(18,18,20,0.26)",
    post: "rgba(18,18,20,0.34)",
    grain: 0.045
  }
};
function digitAt(v, place) {
  return Math.floor(v / 10 ** place) % 10;
}
function leadOf(v) {
  return v <= 0 ? -1 : Math.floor(Math.log10(v) + 1e-9);
}
function buildSteps(value, places) {
  const seq = [0];
  const add = (v) => {
    if (v > seq[seq.length - 1] && v <= value) seq.push(v);
  };
  for (const v of [3, 6, 9, 10]) add(v);
  for (let pl = 2; pl < places; pl++) {
    const top = 10 ** pl;
    add(Math.round(top * MID[pl % MID.length]));
    add(top - 1);
    add(top);
  }
  add(value);
  const times = [START];
  let clock = START;
  for (let k = 1; k < seq.length; k++) {
    const prog = (k - 1) / Math.max(1, seq.length - 2);
    let gap = interpolate(prog, [0, 1], [9, 5]);
    let carry = false;
    for (let pl = 0; pl < places; pl++) {
      if (digitAt(seq[k], pl) < digitAt(seq[k - 1], pl)) carry = true;
    }
    if (carry) gap += 4;
    if (k === seq.length - 1 && k > 1) gap += 6;
    clock += gap;
    times.push(clock);
  }
  return { seq, times };
}
function buildMoves(seq, times, places) {
  const moves = [];
  for (let pl = 0; pl < places; pl++) {
    const rod = Array.from({ length: BEADS }, () => []);
    for (let k = 1; k < seq.length; k++) {
      const d0 = digitAt(seq[k - 1], pl);
      const d1 = digitAt(seq[k], pl);
      if (d0 === d1) continue;
      let lowerReset = false;
      for (let q = 0; q < pl; q++) {
        if (digitAt(seq[k], q) < digitAt(seq[k - 1], q)) lowerReset = true;
      }
      const delay = d1 > d0 && lowerReset ? CARRY_DELAY : 0;
      for (let i = 0; i < BEADS; i++) {
        const c0 = i >= BEADS - d0 ? 1 : 0;
        const c1 = i >= BEADS - d1 ? 1 : 0;
        if (c0 === c1) continue;
        const order = c1 > c0 ? BEADS - d0 - 1 - i : i - (BEADS - d0);
        rod[i].push({ at: times[k] + delay + order * 0.7, from: c0, to: c1 });
      }
    }
    moves.push(rod);
  }
  return moves;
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
function AbacusCount({
  value = 48216,
  label = "renders this week",
  accent = "#3B5BFD",
  theme = "dark",
  speed = 1
}) {
  const t = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width / 1280, height / 720);
  const p = THEMES[theme];
  const target = Math.max(0, Math.min(999999, Math.round(value)));
  const places = Math.max(3, String(target).length);
  const { seq, times } = useMemo(
    () => buildSteps(target, places),
    [target, places]
  );
  const moves = useMemo(
    () => buildMoves(seq, times, places),
    [seq, times, places]
  );
  let kNow = 0;
  for (let k = 0; k < times.length; k++) if (t >= times[k]) kNow = k;
  const lead = leadOf(seq[kNow]);
  const lastAt = times[times.length - 1];
  const cx = width / 2;
  const cy = height / 2;
  const D = 32 * u;
  const rodGap = 58 * u;
  const pad = 6 * u;
  const travel = 5.5 * D;
  const rodLen = BEADS * D + travel + 2 * pad;
  const postW = 5 * u;
  const numSize = 132 * u;
  const cell = numSize * 0.58;
  const commaW = numSize * 0.28;
  const commas = Math.floor((places - 1) / 3);
  const readW = places * cell + commas * commaW;
  const gapX = 88 * u;
  const totalW = rodLen + 2 * postW + gapX + readW;
  const x0 = cx - totalW / 2 + postW;
  const x1 = x0 + rodLen;
  const readX = x1 + postW + gapX;
  const abH = (places - 1) * rodGap;
  const rodY = (row) => cy - abH / 2 + row * rodGap;
  const postTop = rodY(0) - D / 2 - 18 * u;
  const postBot = rodY(places - 1) + D / 2 + 18 * u;
  const restX = (i) => x0 + pad + i * D + D / 2;
  const countX = (i) => x1 - pad - (BEADS - 1 - i) * D - D / 2;
  const frameIn = interpolate(t, [0, 16], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const push = interpolate(t, [0, lastAt + 40], [0.985, 1.01], {
    ...CLAMP,
    easing: EASE_IO
  });
  const gradId = `ab${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const drift = interpolate(t, [0, lastAt + 40], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const leadGrad = `linear-gradient(${165 - 10 * drift}deg, ${p.stops[0]} 0%, ${p.stops[1]} 30%, ${p.stops[2]} 66%, ${p.stops[3]} 100%)`;
  const rodsEls = [];
  const beadEls = [];
  for (let row = 0; row < places; row++) {
    const pl = places - 1 - row;
    const y = rodY(row);
    const rodK = interpolate(t, [2 + row * 2, 18 + row * 2], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT
    });
    rodsEls.push(
      /* @__PURE__ */ jsx(
        "line",
        {
          x1: x0,
          y1: y,
          x2: x0 + rodLen * rodK,
          y2: y,
          stroke: p.rod,
          strokeWidth: Math.max(1, 1.5 * u)
        },
        `r${pl}`
      )
    );
    const xs = [];
    const states = [];
    for (let i = 0; i < BEADS; i++) {
      let st = i >= BEADS - digitAt(seq[0], pl) ? 1 : 0;
      for (const m of moves[pl][i]) {
        if (t < m.at) break;
        st += (m.to - m.from) * spring({ frame: t - m.at, fps, config: BEAD_SPRING });
      }
      states.push(st);
      xs.push(restX(i) + (countX(i) - restX(i)) * st);
    }
    for (let i = 1; i < BEADS; i++) xs[i] = Math.max(xs[i], xs[i - 1] + D);
    for (let i = BEADS - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] - D);
    for (let i = 0; i < BEADS; i++) {
      const bIn = interpolate(
        t,
        [6 + row * 2 + i * 0.6, 14 + row * 2 + i * 0.6],
        [0, 1],
        { ...CLAMP, easing: EASE_OUT }
      );
      const by = y + (1 - bIn) * -6 * u;
      const br = D / 2 - 0.75 * u;
      const lit = Math.max(0, Math.min(1, states[i]));
      beadEls.push(
        /* @__PURE__ */ jsxs("g", { opacity: bIn, children: [
          /* @__PURE__ */ jsx("circle", { cx: xs[i], cy: by, r: br, fill: p.bead }),
          lit > 0 ? /* @__PURE__ */ jsx(
            "circle",
            {
              cx: xs[i],
              cy: by,
              r: br,
              fill: `url(#${gradId})`,
              opacity: lit
            }
          ) : null
        ] }, `b${pl}-${i.toString()}`)
      );
    }
  }
  const digitEls = [];
  for (let pl = places - 1; pl >= 0; pl--) {
    let kc = 0;
    for (let k = 1; k <= kNow; k++) {
      if (digitAt(seq[k], pl) !== digitAt(seq[k - 1], pl)) kc = k;
    }
    const tick = kc === 0 ? 1 : interpolate(t, [times[kc], times[kc] + TICK], [0, 1], {
      ...CLAMP,
      easing: EASE_OUT
    });
    const dNew = digitAt(seq[kc], pl);
    const isLead = pl === lead;
    const color = pl > lead ? p.faint : isLead ? "transparent" : p.fg;
    digitEls.push(
      /* @__PURE__ */ jsx(
        "span",
        {
          style: {
            display: "inline-block",
            width: cell,
            textAlign: "center",
            color,
            ...isLead ? {
              backgroundImage: leadGrad,
              WebkitBackgroundClip: "text",
              backgroundClip: "text"
            } : null,
            opacity: 0.8 + 0.2 * tick,
            transform: `translateY(${(1 - tick) * 6}%)`
          },
          children: dNew
        },
        `d${pl}`
      )
    );
    if (pl > 0 && pl % 3 === 0) {
      digitEls.push(
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              display: "inline-block",
              width: commaW,
              textAlign: "center",
              color: pl > lead ? p.faint : p.fg
            },
            children: ","
          },
          `c${pl}`
        )
      );
    }
  }
  const labelIn = interpolate(t, [lastAt + 6, lastAt + 24], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const blockH = numSize * 1.12 + 10 * u + 24 * u * 1.3;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: p.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          background: `radial-gradient(75% 55% at ${46 + 6 * drift}% 112%, color-mix(in oklab, ${RISE.c[2]} ${p.ground * 100}%, transparent) 0%, color-mix(in oklab, ${RISE.c[3]} ${p.ground * 100}%, transparent) 45%, transparent 100%)`,
          opacity: frameIn
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      AbsoluteFill,
      {
        style: { transform: `scale(${push})`, transformOrigin: "50% 50%" },
        children: [
          /* @__PURE__ */ jsxs(
            "svg",
            {
              width,
              height,
              style: { position: "absolute", inset: 0 },
              "aria-hidden": true,
              children: [
                /* @__PURE__ */ jsxs("g", { opacity: frameIn, children: [
                  /* @__PURE__ */ jsx(
                    "rect",
                    {
                      x: x0 - postW,
                      y: postTop,
                      width: postW,
                      height: postBot - postTop,
                      rx: postW / 2,
                      fill: p.post
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "rect",
                    {
                      x: x1,
                      y: postTop,
                      width: postW,
                      height: postBot - postTop,
                      rx: postW / 2,
                      fill: p.post
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
                  "linearGradient",
                  {
                    id: gradId,
                    gradientUnits: "userSpaceOnUse",
                    x1: x1 - travel * (1.1 + 0.15 * drift),
                    y1: postTop,
                    x2: x1,
                    y2: postBot,
                    children: [
                      /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.stops[0] }),
                      /* @__PURE__ */ jsx("stop", { offset: "0.34", stopColor: p.stops[1] }),
                      /* @__PURE__ */ jsx("stop", { offset: "0.7", stopColor: p.stops[2] }),
                      /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: p.stops[3] })
                    ]
                  }
                ) }),
                rodsEls,
                beadEls
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                left: readX,
                top: cy - blockH / 2,
                opacity: frameIn
              },
              children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      display: "flex",
                      fontFamily: geist,
                      fontWeight: 300,
                      fontSize: numSize,
                      lineHeight: 1.12,
                      letterSpacing: "-0.03em",
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap"
                    },
                    children: digitEls
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: 12 * u,
                      marginTop: 10 * u,
                      paddingLeft: numSize * 0.06,
                      fontFamily: geist,
                      fontWeight: 400,
                      fontSize: 24 * u,
                      lineHeight: 1.3,
                      letterSpacing: "-0.01em",
                      color: p.muted,
                      whiteSpace: "nowrap",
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
                            flexShrink: 0
                          }
                        }
                      ),
                      label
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
          background: `radial-gradient(ellipse 80% 80% at 50% 50%, transparent 62%, ${p.bg} 100%)`,
          opacity: 0.55
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: p.grain })
  ] });
}
export {
  AbacusCount
};
