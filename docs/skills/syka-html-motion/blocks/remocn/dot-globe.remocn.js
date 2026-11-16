/*
 * Dot Globe: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/dot-globe
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:InstrumentSans
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("InstrumentSans", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:InstrumentSerif
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("InstrumentSerif", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/dot-globe/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sans } = loadFont("normal", {
  weights: ["400", "500"],
  subsets: ["latin"]
});
var { fontFamily: serif } = loadFont2("italic", {
  weights: ["400"],
  subsets: ["latin"]
});
var LIMB = ["#e9ecff", "#8a8bff", "#4b2bd6", "#160c3a"];
var C = {
  london: { name: "London", lat: 51.5, lon: -0.13 },
  lagos: { name: "Lagos", lat: 6.52, lon: 3.38 },
  berlin: { name: "Berlin", lat: 52.52, lon: 13.4 },
  nairobi: { name: "Nairobi", lat: -1.29, lon: 36.82 },
  lisbon: { name: "Lisbon", lat: 38.72, lon: -9.14 },
  newYork: { name: "New York", lat: 40.71, lon: -74 },
  saoPaulo: { name: "São Paulo", lat: -23.55, lon: -46.63 },
  madrid: { name: "Madrid", lat: 40.42, lon: -3.7 },
  mexico: { name: "Mexico City", lat: 19.43, lon: -99.13 },
  dakar: { name: "Dakar", lat: 14.7, lon: -17.44 },
  bogota: { name: "Bogotá", lat: 4.71, lon: -74.07 },
  toronto: { name: "Toronto", lat: 43.65, lon: -79.38 },
  cairo: { name: "Cairo", lat: 30.04, lon: 31.24 }
};
var DEFAULT_ROUTES = [
  { from: C.london, to: C.lagos },
  { from: C.berlin, to: C.cairo },
  { from: C.lisbon, to: C.newYork },
  { from: C.madrid, to: C.saoPaulo },
  { from: C.london, to: C.toronto },
  { from: C.dakar, to: C.bogota },
  { from: C.newYork, to: C.mexico }
];
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var ROUTE_START = 18;
var ROUTE_GAP = 20;
var FLIGHT = 32;
var LAND = [
  "............................#######..#################...........#..............##.........######.......................",
  "......................#######..###......#############.........................###.....################..................",
  "......####################.##########....############.............####........#...##.#################################..",
  "....###################################...########..............##########.#############################################",
  ".....###########################....###...#####.....###........#########################################################",
  ".....#########################....###......###...............#####.###################################################..",
  "......####....###############.....#####...................#...####.############################################.##......",
  "......##........################..######.................###..###..########################################.....##......",
  ".................########################................#.#################################################....#.......",
  "..................#######################.................##################################################............",
  "..................######################...................###############################################..............",
  "..................####################...................#############...###.############################..#............",
  "..................##################.....................####....###########.##########################.................",
  "...................################......................###.##....#.################################.#...#.............",
  "....................###############......................#######........############################..####..............",
  ".....................#############.......................############################################..#................",
  "......................######....#.......................####################.########################...................",
  ".......................#####...........................######################.######################....................",
  "........................####.....#....................##################.#######...################.....................",
  ".........................###.##...###.................#########################.....#####..#####........................",
  "...........................####.......................###################.####......####....####....#...................",
  "..............................##......................######################.........##......####...#...................",
  "...............................##.#####................######################........##.....#.##........................",
  ".................................########...............#####################.........#......#.......#..................",
  "..................................#########..............###..##############................###...##....................",
  ".................................###########...................############..................##.####....................",
  ".................................############..................###########...................##.###.#...###.............",
  ".................................###############................#########.....................##...##....####...........",
  ".................................################...............#########.......................##........####..........",
  "..................................##############................##########..............................................",
  "..................................##############................##########..#.........................####.#............",
  "...................................############.................#########..##........................########...........",
  "....................................###########.................########..##.......................###########..........",
  "....................................##########...................#######..##......................#############.........",
  "....................................#########....................######...........................#############.........",
  "....................................########.....................######...........................#############.........",
  "....................................#######.......................####............................#############.........",
  "....................................######........................###.............................##......#####.........",
  "...................................######.................................................................####........#.",
  "...................................####...............................................................................#.",
  "...................................####.............................................................................##..",
  "...................................###..............................................................................#...",
  "...................................###..................................................................................",
  "...................................##..................................................................................."
];
var CELL = 3;
var LAT_TOP = 78;
function isLand(latDeg, lonDeg) {
  if (latDeg >= LAT_TOP || latDeg < LAT_TOP - LAND.length * CELL) return false;
  const r = Math.floor((LAT_TOP - latDeg) / CELL);
  const c = Math.floor((lonDeg + 180) / CELL);
  return LAND[r]?.[Math.min(c, LAND[0].length - 1)] === "#";
}
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
var DEG = Math.PI / 180;
var DOTS = (() => {
  const n = 9e3;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const out = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + 0.5) / n;
    const lat = Math.asin(y);
    const lon = (i * golden % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    if (isLand(lat / DEG, lon / DEG)) {
      out.push({ cl: Math.cos(lat), sl: y, lon, h: hash(i) });
    }
  }
  return out;
})();
function toVec(c) {
  const la = c.lat * DEG;
  const lo = c.lon * DEG;
  return [
    Math.cos(la) * Math.sin(lo),
    Math.sin(la),
    Math.cos(la) * Math.cos(lo)
  ];
}
function slerp(a, b, s) {
  const d = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(d);
  if (om < 1e-4) return a;
  const k1 = Math.sin((1 - s) * om) / Math.sin(om);
  const k2 = Math.sin(s * om) / Math.sin(om);
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}
var THEMES = {
  dark: {
    bg: "#0A0A0B",
    stage: "rgba(255,255,255,0.05)",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    dot: [236, 234, 230],
    backDot: 0.07,
    body0: "#1A1830",
    body1: "#0B0A12",
    rim: LIMB[0],
    /** Atmosphere strength and the counter's fill, top → bottom. */
    air: 1,
    count: [LIMB[0], LIMB[0], LIMB[1]],
    shadow: "rgba(0,0,0,0)",
    grain: 0.06
  },
  light: {
    bg: "#F5F4F0",
    stage: "rgba(255,255,255,0.9)",
    fg: "#121214",
    muted: "#6E6C67",
    dot: [34, 33, 36],
    backDot: 0.06,
    body0: "#FFFFFF",
    body1: "#E6E5F0",
    rim: "#FFFFFF",
    air: 0.55,
    count: [LIMB[3], LIMB[3], LIMB[2]],
    shadow: "rgba(70,60,45,0.22)",
    grain: 0.04
  }
};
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
              seed: 3,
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
function Counter({
  value,
  since,
  fontSize,
  fill
}) {
  const p = interpolate(since, [0, 12], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const prev = String(value - 1);
  const next = String(value);
  const width = Math.max(prev.length, next.length);
  const cells = Array.from({ length: width }, (_, i) => {
    const a = prev.padStart(width, " ")[i];
    const b = next.padStart(width, " ")[i];
    return { a, b, moving: a !== b };
  });
  const paint = {
    backgroundImage: `linear-gradient(180deg, ${fill[0]} 12%, ${fill[1]} 40%, ${fill[2]} 92%)`,
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent"
  };
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        display: "flex",
        fontFamily: sans,
        fontWeight: 400,
        fontSize,
        lineHeight: 1,
        letterSpacing: "-0.055em",
        fontVariantNumeric: "tabular-nums"
      },
      children: cells.map((c, i) => /* @__PURE__ */ jsxs(
        "span",
        {
          style: {
            position: "relative",
            display: "inline-block",
            height: fontSize * 1.02,
            overflow: "hidden"
          },
          children: [
            /* @__PURE__ */ jsx("span", { style: { visibility: "hidden" }, children: c.b === " " ? "" : "0" }),
            c.moving ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    ...paint,
                    position: "absolute",
                    left: 0,
                    top: 0,
                    transform: `translateY(${-p * fontSize}px)`,
                    opacity: 1 - p
                  },
                  children: c.a
                }
              ),
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    ...paint,
                    position: "absolute",
                    left: 0,
                    top: 0,
                    transform: `translateY(${(1 - p) * fontSize}px)`,
                    opacity: p
                  },
                  children: c.b
                }
              )
            ] }) : /* @__PURE__ */ jsx("span", { style: { ...paint, position: "absolute", left: 0, top: 0 }, children: c.b })
          ]
        },
        i
      ))
    }
  );
}
function DotGlobe({
  count = 142,
  prefix = "Live in",
  suffix = "countries",
  routes = DEFAULT_ROUTES,
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = height / 720;
  const th = THEMES[theme];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const settle = interpolate(t, [0, 60], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const tiltP = interpolate(t, [0, 210], [0, 1], { ...CLAMP, easing: EASE_IO });
  const tilt = (6 + 14 * tiltP) * DEG;
  const lon0 = (8 - t * 0.24) * DEG;
  const R = height * 0.42 * (0.94 + 0.06 * settle);
  const cx = width * 0.655;
  const cy = height * 0.52 + (1 - settle) * 18 * u;
  const ct = Math.cos(tilt);
  const stl = Math.sin(tilt);
  const cl0 = Math.cos(lon0);
  const sl0 = Math.sin(lon0);
  const rot = (v) => {
    const x = v[0] * cl0 - v[2] * sl0;
    const z0 = v[0] * sl0 + v[2] * cl0;
    const y = v[1] * ct - z0 * stl;
    const z = v[1] * stl + z0 * ct;
    return [x, y, z];
  };
  const proj = (p) => [cx + p[0] * R, cy - p[1] * R];
  const hidden = (p) => p[2] < 0 && p[0] * p[0] + p[1] * p[1] < 1;
  const L = [-0.5, 0.55, 0.67];
  const back = [];
  const front = [];
  const baseR = 2.15 * u * (R / (height * 0.42));
  for (let i = 0; i < DOTS.length; i++) {
    const d = DOTS[i];
    const appear = interpolate(t, [d.h * 18, d.h * 18 + 12], [0, 1], CLAMP);
    if (appear <= 0) continue;
    const lon = d.lon;
    const v = [d.cl * Math.sin(lon), d.sl, d.cl * Math.cos(lon)];
    const p = rot(v);
    const [sx, sy] = proj(p);
    if (p[2] < 0) {
      back.push(
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: sx,
            cy: sy,
            r: baseR * 0.62,
            fillOpacity: th.backDot * appear
          },
          i
        )
      );
    } else {
      const lambert = Math.max(0, p[0] * L[0] + p[1] * L[1] + p[2] * L[2]);
      const o = (0.28 + 0.72 * lambert) * appear * (0.35 + 0.65 * Math.min(1, p[2] * 3));
      front.push(
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: sx,
            cy: sy,
            r: baseR * (0.55 + 0.45 * Math.sqrt(p[2])),
            fillOpacity: o
          },
          i
        )
      );
    }
  }
  let landed = 0;
  let lastLanding = -999;
  const arcs = [];
  const pins = [];
  const labels = [];
  routes.forEach((route, ri) => {
    const start = ROUTE_START + ri * ROUTE_GAP;
    const lt = t - start;
    if (lt < -4) return;
    const a = toVec(route.from);
    const b = toVec(route.to);
    const ang = Math.acos(
      Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
    );
    const lift = 0.07 + 0.34 * (ang / Math.PI);
    const head = interpolate(lt, [0, FLIGHT], [0, 1], {
      ...CLAMP,
      easing: EASE_IO
    });
    const tail = interpolate(lt, [FLIGHT * 0.55, FLIGHT + 26], [0, 1], {
      ...CLAMP,
      easing: EASE_IO
    });
    const landAt = start + FLIGHT;
    if (t >= landAt) {
      landed += 1;
      lastLanding = landAt;
    }
    const pa = rot(a);
    const [ax, ay] = proj(pa);
    const originO = interpolate(lt, [-4, 4], [0, 1], CLAMP);
    if (!hidden(pa)) {
      pins.push(
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: ax,
            cy: ay,
            r: 2.6 * u,
            fill: accent,
            opacity: originO * Math.min(1, pa[2] * 4)
          },
          `o${ri}`
        )
      );
    }
    const STEPS = 56;
    if (head > tail) {
      for (let k = 0; k < STEPS; k++) {
        const s0 = k / STEPS;
        const s1 = (k + 1) / STEPS;
        if (s1 < tail || s0 > head) continue;
        const ss0 = Math.max(s0, tail);
        const ss1 = Math.min(s1, head);
        const pt = (s) => {
          const g = slerp(a, b, s);
          const r = 1 + lift * Math.sin(Math.PI * s);
          return rot([g[0] * r, g[1] * r, g[2] * r]);
        };
        const q0 = pt(ss0);
        const q1 = pt(ss1);
        if (hidden(q0) || hidden(q1)) continue;
        const [x0, y0] = proj(q0);
        const [x1, y1] = proj(q1);
        const rel = (ss1 - tail) / Math.max(1e-3, head - tail);
        arcs.push(
          /* @__PURE__ */ jsx(
            "line",
            {
              x1: x0,
              y1: y0,
              x2: x1,
              y2: y1,
              stroke: accent,
              strokeWidth: 2.4 * u,
              strokeLinecap: "round",
              opacity: 0.15 + 0.85 * rel
            },
            `a${ri}-${k}`
          )
        );
      }
      if (lt < FLIGHT) {
        const g = slerp(a, b, head);
        const r = 1 + lift * Math.sin(Math.PI * head);
        const hp = rot([g[0] * r, g[1] * r, g[2] * r]);
        if (!hidden(hp)) {
          const [hx, hy] = proj(hp);
          arcs.push(
            /* @__PURE__ */ jsx("circle", { cx: hx, cy: hy, r: 3.2 * u, fill: accent }, `h${ri}`)
          );
        }
      }
    }
    const since = t - landAt;
    const pb = rot(b);
    if (since >= 0 && !hidden(pb)) {
      const up = Math.abs(b[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
      const e1 = [
        up[1] * b[2] - up[2] * b[1],
        up[2] * b[0] - up[0] * b[2],
        up[0] * b[1] - up[1] * b[0]
      ];
      const n1 = Math.hypot(...e1);
      e1[0] /= n1;
      e1[1] /= n1;
      e1[2] /= n1;
      const e2 = [
        b[1] * e1[2] - b[2] * e1[1],
        b[2] * e1[0] - b[0] * e1[2],
        b[0] * e1[1] - b[1] * e1[0]
      ];
      [0, 7].forEach((delay, k) => {
        const rp = interpolate(since - delay, [0, 30], [0, 1], {
          ...CLAMP,
          easing: EASE_OUT
        });
        if (rp <= 0 || rp >= 1) return;
        const rho = 0.012 + rp * 0.085;
        const pts = [];
        for (let j = 0; j <= 32; j++) {
          const th2 = j / 32 * Math.PI * 2;
          const cr = Math.cos(rho);
          const sr = Math.sin(rho);
          const w = [
            b[0] * cr + sr * (Math.cos(th2) * e1[0] + Math.sin(th2) * e2[0]),
            b[1] * cr + sr * (Math.cos(th2) * e1[1] + Math.sin(th2) * e2[1]),
            b[2] * cr + sr * (Math.cos(th2) * e1[2] + Math.sin(th2) * e2[2])
          ];
          const [px, py] = proj(rot(w));
          pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
        }
        arcs.push(
          /* @__PURE__ */ jsx(
            "polygon",
            {
              points: pts.join(" "),
              fill: "none",
              stroke: accent,
              strokeWidth: (1.6 - k * 0.4) * u,
              opacity: (1 - rp) * (k === 0 ? 0.9 : 0.5)
            },
            `r${ri}-${k}`
          )
        );
      });
      const [bx, by] = proj(pb);
      const pinP = interpolate(since, [0, 8], [0, 1], {
        ...CLAMP,
        easing: EASE_OUT
      });
      pins.push(
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: bx,
            cy: by,
            r: (2.4 + 1.6 * (1 - pinP) + 0.6) * u,
            fill: accent,
            stroke: th.bg,
            strokeWidth: 1.2 * u,
            opacity: Math.min(1, pb[2] * 4)
          },
          `p${ri}`
        )
      );
      const labelO = interpolate(since, [2, 12], [0, 1], CLAMP) * interpolate(since, [44, 58], [1, 0], CLAMP);
      if (labelO > 0) {
        labels.push(
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: bx + 12 * u,
                top: by - 9 * u,
                fontFamily: sans,
                fontSize: 13 * u,
                fontWeight: 500,
                letterSpacing: "-0.005em",
                color: th.fg,
                whiteSpace: "nowrap",
                opacity: labelO,
                transform: `translateX(${(1 - labelO) * -6 * u}px)`,
                textShadow: `0 0 ${6 * u}px ${th.bg}, 0 0 ${2 * u}px ${th.bg}`
              },
              children: route.to.name
            },
            `l${ri}`
          )
        );
      }
    }
  });
  const value = count - routes.length + landed;
  const textP = (d) => interpolate(t, [6 + d, 34 + d], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const marginX = width * 0.094;
  const bigSize = Math.min(168 * u, width * 0.13);
  const smallSize = 40 * u;
  const dotFill = `rgb(${th.dot[0]},${th.dot[1]},${th.dot[2]})`;
  const textItem = (d) => ({
    opacity: textP(d),
    transform: `translateY(${(1 - textP(d)) * 18 * u}px)`
  });
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: th.bg, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 60% 70% at 62% 35%, ${th.stage}, transparent 72%)`
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "svg",
      {
        width,
        height,
        style: { position: "absolute", inset: 0 },
        "aria-hidden": true,
        children: [
          /* @__PURE__ */ jsxs("defs", { children: [
            /* @__PURE__ */ jsxs("radialGradient", { id: `body${uid}`, cx: "38%", cy: "30%", r: "75%", children: [
              /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: th.body0 }),
              /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: th.body1 })
            ] }),
            /* @__PURE__ */ jsxs("radialGradient", { id: `rim${uid}`, cx: "50%", cy: "50%", r: "50%", children: [
              /* @__PURE__ */ jsx("stop", { offset: "80%", stopColor: th.rim, stopOpacity: 0 }),
              /* @__PURE__ */ jsx("stop", { offset: "96%", stopColor: th.rim, stopOpacity: 0.35 }),
              /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: th.rim, stopOpacity: 0.9 })
            ] }),
            /* @__PURE__ */ jsxs("linearGradient", { id: `rimMask${uid}`, x1: "0", y1: "0", x2: "1", y2: "1", children: [
              /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: "#fff", stopOpacity: 1 }),
              /* @__PURE__ */ jsx("stop", { offset: "55%", stopColor: "#fff", stopOpacity: 0.15 }),
              /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: "#fff", stopOpacity: 0 })
            ] }),
            /* @__PURE__ */ jsx("mask", { id: `rm${uid}`, children: /* @__PURE__ */ jsx(
              "rect",
              {
                x: cx - R,
                y: cy - R,
                width: R * 2,
                height: R * 2,
                fill: `url(#rimMask${uid})`
              }
            ) }),
            /* @__PURE__ */ jsxs(
              "radialGradient",
              {
                id: `air${uid}`,
                gradientUnits: "userSpaceOnUse",
                cx,
                cy,
                r: R * 1.5,
                children: [
                  /* @__PURE__ */ jsx(
                    "stop",
                    {
                      offset: `${100 / 1.5 * 0.96}%`,
                      stopColor: LIMB[1],
                      stopOpacity: 0
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "stop",
                    {
                      offset: `${100 / 1.5 * 1}%`,
                      stopColor: LIMB[0],
                      stopOpacity: 0.75
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "stop",
                    {
                      offset: `${100 / 1.5 * 1.03}%`,
                      stopColor: LIMB[1],
                      stopOpacity: 0.45
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "stop",
                    {
                      offset: `${100 / 1.5 * 1.12}%`,
                      stopColor: LIMB[2],
                      stopOpacity: 0.22
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "stop",
                    {
                      offset: `${100 / 1.5 * 1.3}%`,
                      stopColor: LIMB[3],
                      stopOpacity: 0.1
                    }
                  ),
                  /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: LIMB[3], stopOpacity: 0 })
                ]
              }
            ),
            /* @__PURE__ */ jsxs("radialGradient", { id: `sh${uid}`, cx: "50%", cy: "50%", r: "50%", children: [
              /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: th.shadow }),
              /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: th.shadow, stopOpacity: 0 })
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            "ellipse",
            {
              cx: cx + R * 0.08,
              cy: cy + R * 1.08,
              rx: R * 0.85,
              ry: R * 0.1,
              fill: `url(#sh${uid})`,
              opacity: settle
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx,
              cy,
              r: R * 1.5,
              fill: `url(#air${uid})`,
              opacity: th.air * interpolate(t, [0, 40, 210], [0, 0.85, 1], {
                ...CLAMP,
                easing: EASE_OUT
              })
            }
          ),
          /* @__PURE__ */ jsx("g", { opacity: interpolate(t, [0, 16], [0, 1], CLAMP), children: /* @__PURE__ */ jsx("circle", { cx, cy, r: R, fill: `url(#body${uid})` }) }),
          /* @__PURE__ */ jsx("g", { fill: dotFill, children: back }),
          /* @__PURE__ */ jsx("g", { fill: dotFill, children: front }),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx,
              cy,
              r: R,
              fill: `url(#rim${uid})`,
              mask: `url(#rm${uid})`,
              opacity: interpolate(t, [4, 30], [0, 1], CLAMP)
            }
          ),
          arcs,
          pins
        ]
      }
    ),
    labels,
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: marginX,
          top: height * 0.5 - (bigSize + smallSize * 2.4) / 2,
          display: "flex",
          flexDirection: "column",
          gap: 6 * u
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                ...textItem(0),
                fontFamily: sans,
                fontWeight: 400,
                fontSize: smallSize,
                letterSpacing: "-0.025em",
                color: th.muted,
                lineHeight: 1.1
              },
              children: prefix
            }
          ),
          /* @__PURE__ */ jsx("div", { style: { ...textItem(3), marginLeft: -bigSize * 0.04 }, children: /* @__PURE__ */ jsx(
            Counter,
            {
              value,
              since: t - lastLanding,
              fontSize: bigSize,
              fill: th.count
            }
          ) }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                ...textItem(6),
                fontFamily: serif,
                fontStyle: "italic",
                fontWeight: 400,
                fontSize: smallSize * 1.3,
                letterSpacing: "-0.01em",
                color: th.fg,
                lineHeight: 1
              },
              children: suffix
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: th.grain })
  ] });
}
export {
  DotGlobe
};
