/*
 * Phone Scroll: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/phone-scroll
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Instrument Serif) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Figtree
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Figtree", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:InstrumentSerif
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("InstrumentSerif", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/phone-scroll/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { GshGround } from "./isla/gsh";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: fontFamily3 } = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var { fontFamily: serifFamily } = loadFont2("italic", {
  weights: ["400"],
  subsets: ["latin"]
});
var SW = 393;
var SH = 852;
var BEZEL = 11;
var BW = SW + BEZEL * 2;
var BH = SH + BEZEL * 2;
var HEADER_H = 196;
var FLICK_START = 40;
var PRESS = 5;
var DRAG = 6;
var TAU = 10;
var SEG = 46;
var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var LIGHT = Easing.bezier(0.22, 1, 0.36, 1);
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
function scrollAt(f, stops, fps) {
  let base = 0;
  for (let i = 0; i < stops.length; i++) {
    const local = f - (FLICK_START + i * SEG) - PRESS;
    if (local <= 0) return base;
    const dist = stops[i] - base;
    const over = Math.sign(dist) * Math.min(26, Math.abs(dist) * 0.035);
    const v0 = (dist + over) / (TAU + DRAG / 2);
    const d0 = v0 * DRAG / 2;
    let y;
    if (local < DRAG) {
      y = base + d0 * (local / DRAG) ** 2;
    } else {
      const t = local - DRAG;
      const momentum = base + d0 + (dist + over - d0) * (1 - Math.exp(-t / TAU));
      const back = spring({
        frame: Math.max(0, t - TAU * 1.9),
        fps,
        config: CARD
      });
      y = momentum - over * back;
    }
    if (i === stops.length - 1 || local < SEG - PRESS) return y;
    base = stops[i];
  }
  return base;
}
var SCENES = {
  coast: {
    sky: ["#5F82B6", "#E2AE90", "#FBD6A8"],
    sun: "#FFF1D6",
    haze: "#F4C9A2",
    far: "#9C7A8C",
    mid: "#5A465A",
    near: "#1E1820",
    fg: "cliff",
    sunY: 0.5,
    water: "#46607F"
  },
  alpine: {
    sky: ["#2F66AE", "#86B1E0", "#DAE7F3"],
    sun: "#FFFFFF",
    haze: "#D3E1EF",
    far: "#8DA4C2",
    mid: "#465D7B",
    near: "#111C26",
    fg: "trees",
    sunY: 0.06,
    snow: true,
    lights: true
  },
  desert: {
    sky: ["#4F7DB2", "#E3B489", "#F5D4A2"],
    sun: "#FFF2D8",
    haze: "#EFC38D",
    far: "#D29E70",
    mid: "#B26A40",
    near: "#6A3720",
    fg: "dunes",
    sunY: 0.45
  },
  lake: {
    sky: ["#527FA6", "#B2CDD2", "#ECEFE4"],
    sun: "#FFFBEA",
    haze: "#DBE5DE",
    far: "#7B9995",
    mid: "#3A5A51",
    near: "#0F1E1A",
    fg: "trees",
    sunY: 0.28,
    water: "#557F88",
    lights: true
  },
  aurora: {
    sky: ["#040914", "#0D1F3A", "#223F63"],
    sun: "#E8F7FF",
    haze: "#2A4A6C",
    far: "#28405F",
    mid: "#132238",
    near: "#050A13",
    fg: "trees",
    sunY: -1,
    lights: true
  }
};
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function ridge(seed, base, amp, sharp, w, h) {
  const pts = [];
  for (let x = -8; x <= w + 8; x += 3) {
    let v = 0;
    for (let o = 0, a = 1, fq = 0.011; o < 5; o++, a *= 0.47, fq *= 2.2) {
      const sn = Math.sin(x * fq + seed * (3.1 + o * 1.7));
      v += (sharp && o < 2 ? 1 - Math.abs(sn) * 1.7 : sn) * a;
    }
    pts.push(`${x},${(base - v * amp).toFixed(1)}`);
  }
  return `M-8,${h} L${pts.join(" L")} L${w + 8},${h} Z`;
}
function treeline(seed, base, tall, w, h) {
  let d = `M-8,${h} L-8,${base} L${w + 8},${base} L${w + 8},${h} Z`;
  for (let x = -6, i = 0; x < w + 8; i++) {
    const edge = Math.abs(x / w - 0.5) * 2;
    const ht = tall * (0.12 + edge ** 1.5 * 0.7 + hash(seed + i * 1.37) * 0.3);
    const tw = ht * (0.26 + hash(seed + i * 2.11) * 0.12);
    for (let k = 0; k < 4; k++) {
      const yb = base - ht * (0.06 + k * 0.19);
      const wk = tw * (1 - k * 0.22);
      d += ` M${(x - wk / 2).toFixed(1)},${yb.toFixed(1)} L${x.toFixed(1)},${(yb - ht * 0.5).toFixed(1)} L${(x + wk / 2).toFixed(1)},${yb.toFixed(1)} Z`;
    }
    x += 2 + hash(seed + i * 3.7) * tw * 0.8;
  }
  return d;
}
function headland(seed, w, h) {
  const pts = [];
  for (let x = -8; x <= w * 0.55; x += 3) {
    const t = Math.max(0, x) / (w * 0.55);
    const n = Math.sin(x * 0.09 + seed) * 0.5 + Math.sin(x * 0.23 + seed * 2.3) * 0.3;
    pts.push(
      `${x},${(h * 0.66 + t ** 1.8 * h * 0.36 + n * h * 0.02).toFixed(1)}`
    );
  }
  return `M-8,${h} L${pts.join(" L")} L${w * 0.55},${h} Z`;
}
function Scenery({
  scene,
  seed,
  w,
  h
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const p = SCENES[scene];
  const night = p.sunY < 0;
  const hz = h * (p.water ? 0.6 : 0.66);
  const sunX = w * (0.28 + hash(seed) * 0.44);
  const sunY = h * p.sunY;
  const ns = Math.round(seed * 10);
  const u = (k) => `url(#${id}${k})`;
  const lit = (k, c, top, bottom, snow = false) => /* @__PURE__ */ jsxs(
    "linearGradient",
    {
      id: `${id}${k}`,
      gradientUnits: "userSpaceOnUse",
      x1: "0",
      y1: top,
      x2: "0",
      y2: bottom,
      children: [
        snow ? /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#F4F7FB" }) : /* @__PURE__ */ jsx(
          "stop",
          {
            offset: "0",
            stopColor: `color-mix(in srgb, ${c} 70%, ${p.haze})`
          }
        ),
        snow ? /* @__PURE__ */ jsx("stop", { offset: "0.3", stopColor: "#D9E2EC" }) : null,
        /* @__PURE__ */ jsx("stop", { offset: snow ? "0.42" : "0.55", stopColor: c }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: `color-mix(in srgb, ${c} 80%, #000)` })
      ]
    }
  );
  const peaks = scene === "alpine" || scene === "aurora";
  const farD = ridge(
    seed + 9,
    hz - 26,
    h * (scene === "alpine" ? 0.2 : peaks ? 0.13 : 0.07),
    peaks,
    w,
    h
  );
  const midD = ridge(
    seed,
    hz - 2,
    h * (scene === "alpine" ? 0.16 : peaks ? 0.1 : 0.06),
    peaks,
    w,
    h
  );
  const scenery = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: farD, fill: u("lf"), filter: u("t"), opacity: 0.92 }),
    /* @__PURE__ */ jsx("rect", { y: hz - 60, width: w, height: 70, fill: u("hz") }),
    /* @__PURE__ */ jsx("path", { d: midD, fill: u("lm"), filter: u("t") }),
    /* @__PURE__ */ jsx("rect", { y: hz - 18, width: w, height: 34, fill: u("hz"), opacity: 0.6 })
  ] });
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: w,
      height: h,
      viewBox: `0 0 ${w} ${h}`,
      style: { display: "block" },
      children: [
        /* @__PURE__ */ jsxs("defs", { children: [
          /* @__PURE__ */ jsxs("linearGradient", { id: `${id}s`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.sky[0] }),
            /* @__PURE__ */ jsx("stop", { offset: "0.45", stopColor: p.sky[1] }),
            /* @__PURE__ */ jsx("stop", { offset: p.water ? "0.6" : "0.66", stopColor: p.sky[2] })
          ] }),
          /* @__PURE__ */ jsxs("radialGradient", { id: `${id}b`, children: [
            /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.sun, stopOpacity: "0.9" }),
            /* @__PURE__ */ jsx("stop", { offset: "0.12", stopColor: p.sun, stopOpacity: "0.5" }),
            /* @__PURE__ */ jsx("stop", { offset: "0.45", stopColor: p.haze, stopOpacity: "0.18" }),
            /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: p.haze, stopOpacity: "0" })
          ] }),
          /* @__PURE__ */ jsxs("linearGradient", { id: `${id}hz`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.haze, stopOpacity: "0" }),
            /* @__PURE__ */ jsx(
              "stop",
              {
                offset: "0.65",
                stopColor: p.haze,
                stopOpacity: night ? 0.25 : 0.6
              }
            ),
            /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: p.haze, stopOpacity: "0" })
          ] }),
          lit("lf", p.far, hz - 26 - h * 0.15, hz + 10, p.snow),
          lit("lm", p.mid, hz - 2 - h * 0.17, hz + 40, p.snow),
          /* @__PURE__ */ jsxs("linearGradient", { id: `${id}fg`, x1: "0", y1: "0", x2: "1", y2: "0", children: [
            /* @__PURE__ */ jsx(
              "stop",
              {
                offset: "0",
                stopColor: scene === "desert" ? `color-mix(in srgb, ${p.near} 55%, ${p.haze})` : p.near
              }
            ),
            /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: p.near })
          ] }),
          /* @__PURE__ */ jsxs("radialGradient", { id: `${id}v`, cx: "0.5", cy: "0.45", r: "0.75", children: [
            /* @__PURE__ */ jsx("stop", { offset: "0.55", stopColor: "#000", stopOpacity: "0" }),
            /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#000", stopOpacity: "0.38" })
          ] }),
          /* @__PURE__ */ jsxs("filter", { id: `${id}t`, x: "-2%", y: "-6%", width: "104%", height: "112%", children: [
            /* @__PURE__ */ jsx(
              "feTurbulence",
              {
                type: "fractalNoise",
                baseFrequency: "0.035 0.1",
                numOctaves: "4",
                seed: ns,
                result: "n"
              }
            ),
            /* @__PURE__ */ jsx(
              "feDisplacementMap",
              {
                in: "SourceGraphic",
                in2: "n",
                scale: "6",
                xChannelSelector: "R",
                yChannelSelector: "G",
                result: "d"
              }
            ),
            /* @__PURE__ */ jsx(
              "feColorMatrix",
              {
                in: "n",
                type: "matrix",
                values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 0.85",
                result: "s"
              }
            ),
            /* @__PURE__ */ jsx("feComposite", { in: "s", in2: "d", operator: "in", result: "sd" }),
            /* @__PURE__ */ jsx("feComposite", { in: "sd", in2: "d", operator: "over" })
          ] }),
          /* @__PURE__ */ jsxs("filter", { id: `${id}r`, x: "0", y: "0", width: "100%", height: "100%", children: [
            /* @__PURE__ */ jsx(
              "feTurbulence",
              {
                type: "fractalNoise",
                baseFrequency: "0.006 0.12",
                numOctaves: "2",
                seed: ns + 3,
                result: "n"
              }
            ),
            /* @__PURE__ */ jsx(
              "feDisplacementMap",
              {
                in: "SourceGraphic",
                in2: "n",
                scale: "10",
                xChannelSelector: "R",
                yChannelSelector: "G"
              }
            ),
            /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: "0.6" })
          ] }),
          /* @__PURE__ */ jsxs("filter", { id: `${id}g`, x: "0", y: "0", width: "100%", height: "100%", children: [
            /* @__PURE__ */ jsx(
              "feTurbulence",
              {
                type: "fractalNoise",
                baseFrequency: "0.9",
                numOctaves: "2",
                seed: ns + 7
              }
            ),
            /* @__PURE__ */ jsx("feColorMatrix", { type: "saturate", values: "0" })
          ] }),
          /* @__PURE__ */ jsx("filter", { id: `${id}f`, children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: "0.8" }) }),
          /* @__PURE__ */ jsx("filter", { id: `${id}glow`, x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: "2.4" }) }),
          /* @__PURE__ */ jsxs("linearGradient", { id: `${id}wd`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: p.water, stopOpacity: "0.1" }),
            /* @__PURE__ */ jsx(
              "stop",
              {
                offset: "1",
                stopColor: `color-mix(in srgb, ${p.water} 60%, #000)`,
                stopOpacity: "0.75"
              }
            )
          ] }),
          /* @__PURE__ */ jsx("clipPath", { id: `${id}wc`, children: /* @__PURE__ */ jsx("rect", { y: hz, width: w, height: h - hz }) })
        ] }),
        /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: u("s") }),
        night ? Array.from({ length: 70 }, (_, i) => /* @__PURE__ */ jsx(
          "circle",
          {
            cx: hash(seed + i * 1.3) * w,
            cy: hash(seed + i * 2.9) * hz * 0.85,
            r: 0.35 + hash(seed + i * 5.1) * 0.75,
            fill: "#fff",
            opacity: 0.35 + hash(seed + i * 7.3) * 0.6
          },
          i
        )) : null,
        night ? /* @__PURE__ */ jsxs("g", { style: { filter: "blur(10px)" }, opacity: 0.75, children: [
          /* @__PURE__ */ jsx(
            "path",
            {
              d: `M-30,${h * 0.36} C${w * 0.25},${h * 0.12} ${w * 0.55},${h * 0.46} ${w + 30},${h * 0.2}`,
              stroke: "#4FF0B0",
              strokeWidth: 26,
              fill: "none",
              opacity: 0.7
            }
          ),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: `M-30,${h * 0.28} C${w * 0.3},${h * 0.06} ${w * 0.6},${h * 0.36} ${w + 30},${h * 0.1}`,
              stroke: "#3BC8B8",
              strokeWidth: 46,
              fill: "none",
              opacity: 0.35
            }
          ),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: `M${w * 0.2},${h * 0.1} C${w * 0.45},${h * 0.02} ${w * 0.7},${h * 0.2} ${w + 30},${h * 0.04}`,
              stroke: "#B07CF0",
              strokeWidth: 30,
              fill: "none",
              opacity: 0.25
            }
          )
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: sunX,
              cy: sunY,
              r: h * (0.2 + p.sunY * 0.7),
              fill: u("b")
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: sunX,
              cy: sunY,
              r: h * 0.032,
              fill: p.sun,
              style: { filter: "blur(1.2px)" }
            }
          )
        ] }),
        scenery,
        p.water ? /* @__PURE__ */ jsxs("g", { clipPath: u("wc"), children: [
          /* @__PURE__ */ jsx("rect", { y: hz, width: w, height: h - hz, fill: p.water }),
          /* @__PURE__ */ jsxs(
            "g",
            {
              transform: `translate(0 ${2 * hz}) scale(1 -1)`,
              opacity: 0.85,
              filter: u("r"),
              children: [
                /* @__PURE__ */ jsx("rect", { width: w, height: hz, fill: u("s") }),
                night ? null : /* @__PURE__ */ jsx("circle", { cx: sunX, cy: sunY, r: h * 0.3, fill: u("b") }),
                scenery
              ]
            }
          ),
          /* @__PURE__ */ jsx("rect", { y: hz, width: w, height: h - hz, fill: u("wd") }),
          night ? null : Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ jsx(
            "rect",
            {
              x: sunX - (6 + i * 1.6) * hash(seed + i * 4.1) - 4,
              y: hz + 3 + i * i * 0.55,
              width: (8 + i * 2.2) * (0.5 + hash(seed + i * 6.7)),
              height: 1 + i * 0.08,
              rx: 0.6,
              fill: p.sun,
              opacity: 0.75 - i * 0.045
            },
            i
          ))
        ] }) : null,
        /* @__PURE__ */ jsx("g", { filter: u("f"), children: p.fg === "trees" ? /* @__PURE__ */ jsx(
          "path",
          {
            d: treeline(seed + 4, h * 0.97, h * 0.3, w, h),
            fill: p.near,
            filter: u("t")
          }
        ) : p.fg === "dunes" ? /* @__PURE__ */ jsx(
          "path",
          {
            d: ridge(seed + 5, h * 0.9, h * 0.07, false, w, h),
            fill: u("fg"),
            filter: u("t")
          }
        ) : /* @__PURE__ */ jsx("path", { d: headland(seed + 5, w, h), fill: p.near, filter: u("t") }) }),
        p.lights ? [0, 1, 2].map((i) => {
          const lx = w * (0.58 + hash(seed + 11) * 0.2) + i * 6;
          const ly = h * 0.9 - i % 2 * 3;
          return /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx(
              "rect",
              {
                x: lx - 3,
                y: ly - 3,
                width: 8,
                height: 7,
                fill: "#FFB35C",
                opacity: 0.7,
                filter: u("glow")
              }
            ),
            /* @__PURE__ */ jsx("rect", { x: lx, y: ly, width: 2.2, height: 2.6, fill: "#FFD9A0" })
          ] }, i);
        }) : null,
        /* @__PURE__ */ jsx("rect", { width: w, height: h, fill: u("v") }),
        /* @__PURE__ */ jsx(
          "rect",
          {
            width: w,
            height: h,
            filter: u("g"),
            opacity: 0.22,
            style: { mixBlendMode: "overlay" }
          }
        )
      ]
    }
  );
}
var LISTINGS = [
  {
    title: "Halcyon Cove, Portugal",
    meta: "Ocean views · 2 beds",
    dates: "Nov 12 – 17",
    price: 218,
    rating: "4.96",
    scene: "coast"
  },
  {
    title: "Fernway Lodge, Norway",
    meta: "Mountain views · 3 beds",
    dates: "Dec 2 – 7",
    price: 304,
    rating: "4.92",
    scene: "alpine"
  },
  {
    title: "Quarry House, Morocco",
    meta: "Desert stay · 1 bed",
    dates: "Jan 8 – 13",
    price: 142,
    rating: "4.88",
    scene: "desert"
  },
  {
    title: "Tessel Cabin, Canada",
    meta: "Lakefront · 2 beds",
    dates: "Nov 20 – 25",
    price: 189,
    rating: "4.97",
    scene: "lake"
  },
  {
    title: "Lumen Dome, Iceland",
    meta: "Northern lights · 1 bed",
    dates: "Feb 3 – 8",
    price: 276,
    rating: "4.99",
    scene: "aurora"
  }
];
function appColors(dark) {
  return dark ? {
    bg: "#121214",
    ink: "#F2F2F3",
    muted: "#9C9CA3",
    hair: "rgba(255,255,255,0.1)",
    pill: "#1D1D20",
    pillShadow: "0 0 0 0.5px rgba(255,255,255,0.12), 0 4px 14px rgba(0,0,0,0.4)",
    bar: "rgba(18,18,20,0.96)",
    dark
  } : {
    bg: "#FFFFFF",
    ink: "#222222",
    muted: "#6A6A6A",
    hair: "#EBEBEB",
    pill: "#FFFFFF",
    pillShadow: "0 0 0 0.5px rgba(0,0,0,0.08), 0 3px 12px rgba(0,0,0,0.1)",
    bar: "rgba(255,255,255,0.97)",
    dark
  };
}
function Icon({
  d,
  size = 24,
  color
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      children: /* @__PURE__ */ jsx("path", { d })
    }
  );
}
var ICONS = {
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  trips: "M4 8h16v11H4zM9 8V5h6v3",
  inbox: "M4 5h16v11H9l-5 4z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.5-6 8-6s7 2 8 6",
  filter: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  cabin: "M3 20h18M5 20V11l7-6 7 6v9M10 20v-5h4v5",
  wave: "M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 10c2-2 4-2 6 0s4 2 6 0 4-2 6 0",
  peak: "M3 20l6-11 4 6 2-3 6 8z",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  lake: "M3 17c3 2 15 2 18 0M6 13l3-5 3 5M12 13l3-6 3 6",
  tag: "M3.5 12.5V4.5h8l9 9-8 8zM8 8.5h.01"
};
function StatusBar({ color }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        height: 54,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "6px 34px 0 50px"
      },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              fontSize: 17,
              fontWeight: 400,
              color,
              letterSpacing: -0.2,
              fontVariantNumeric: "tabular-nums"
            },
            children: "9:41"
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 6, alignItems: "center" }, children: [
          /* @__PURE__ */ jsx("svg", { width: "18", height: "12", viewBox: "0 0 18 12", children: [0, 1, 2, 3].map((i) => /* @__PURE__ */ jsx(
            "rect",
            {
              x: i * 4.6,
              y: 9 - i * 3,
              width: 3.2,
              height: 3 + i * 3,
              rx: 0.8,
              fill: color
            },
            i
          )) }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 25,
                height: 12,
                borderRadius: 3.5,
                boxShadow: `inset 0 0 0 1px ${color}`,
                padding: 1.5,
                boxSizing: "border-box",
                opacity: 0.9
              },
              children: /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    width: "78%",
                    height: "100%",
                    borderRadius: 2,
                    background: color
                  }
                }
              )
            }
          )
        ] })
      ]
    }
  );
}
function ListingCard({
  l,
  i,
  c
}) {
  return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 30 }, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "relative",
          borderRadius: 14,
          overflow: "hidden",
          height: 322,
          outline: `1px solid ${c.dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
          outlineOffset: -1
        },
        children: [
          /* @__PURE__ */ jsx(Scenery, { scene: l.scene, seed: i * 1.7 + 0.4, w: 345, h: 322 }),
          i === 0 ? /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                top: 14,
                left: 14,
                background: "rgba(255,255,255,0.95)",
                borderRadius: 999,
                padding: "6px 11px",
                fontSize: 13,
                fontWeight: 400,
                color: "#222"
              },
              children: "Guest favourite"
            }
          ) : null,
          /* @__PURE__ */ jsx("div", { style: { position: "absolute", top: 14, right: 14 }, children: /* @__PURE__ */ jsx("svg", { width: "26", height: "26", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx(
            "path",
            {
              d: ICONS.heart,
              fill: "rgba(0,0,0,0.3)",
              stroke: "#fff",
              strokeWidth: 1.5
            }
          ) }) }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                bottom: 12,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
                gap: 5
              },
              children: [0, 1, 2, 3, 4].map((d) => /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    background: "#fff",
                    opacity: d === 0 ? 1 : 0.55
                  }
                },
                d
              ))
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
          justifyContent: "space-between",
          marginTop: 12,
          fontSize: 15.5,
          color: c.ink
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { fontWeight: 400 }, children: l.title }),
          /* @__PURE__ */ jsxs(
            "span",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontVariantNumeric: "tabular-nums"
              },
              children: [
                /* @__PURE__ */ jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", "aria-hidden": true, children: /* @__PURE__ */ jsx(
                  "path",
                  {
                    d: "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z",
                    fill: c.ink
                  }
                ) }),
                l.rating
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 15, color: c.muted, marginTop: 2 }, children: l.meta }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 15, color: c.muted, marginTop: 2 }, children: l.dates }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          fontSize: 15,
          color: c.muted,
          marginTop: 6,
          fontVariantNumeric: "tabular-nums"
        },
        children: [
          /* @__PURE__ */ jsxs("span", { style: { color: c.ink, textDecoration: "underline" }, children: [
            "$",
            l.price
          ] }),
          " ",
          "night"
        ]
      }
    )
  ] });
}
function FeesNotice({ c }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        marginBottom: 30,
        padding: "14px 0",
        borderTop: `1px solid ${c.hair}`,
        borderBottom: `1px solid ${c.hair}`,
        display: "flex",
        gap: 12,
        alignItems: "center",
        fontSize: 15,
        color: c.ink
      },
      children: [
        /* @__PURE__ */ jsx(Icon, { d: ICONS.tag, size: 22, color: c.ink }),
        /* @__PURE__ */ jsxs("span", { children: [
          "Prices include all fees",
          /* @__PURE__ */ jsx("span", { style: { color: c.muted }, children: " · 1,240 stays this week" })
        ] })
      ]
    }
  );
}
function AppHeader({ scrolled, c }) {
  const cats = [
    ["cabin", "Cabins"],
    ["wave", "Beachfront"],
    ["peak", "Peaks"],
    ["sun", "Desert"],
    ["lake", "Lakes"]
  ];
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: HEADER_H,
        background: c.bg,
        zIndex: 2,
        boxShadow: `0 1px 0 ${c.hair}, 0 6px 14px rgba(0,0,0,${scrolled * (c.dark ? 0.3 : 0.06)})`
      },
      children: [
        /* @__PURE__ */ jsx(StatusBar, { color: c.ink }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              margin: "8px 24px 0",
              height: 58,
              borderRadius: 29,
              background: c.pill,
              boxShadow: c.pillShadow,
              display: "flex",
              alignItems: "center",
              padding: "0 10px 0 20px",
              gap: 14
            },
            children: [
              /* @__PURE__ */ jsx(Icon, { d: ICONS.search, size: 20, color: c.ink }),
              /* @__PURE__ */ jsxs("div", { style: { flex: 1 }, children: [
                /* @__PURE__ */ jsx("div", { style: { fontSize: 15, fontWeight: 400, color: c.ink }, children: "Where to?" }),
                /* @__PURE__ */ jsx("div", { style: { fontSize: 12.5, color: c.muted, marginTop: 1 }, children: "Anywhere · Any week · Add guests" })
              ] }),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    boxShadow: `inset 0 0 0 1px ${c.hair}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  },
                  children: /* @__PURE__ */ jsx(Icon, { d: ICONS.filter, size: 17, color: c.ink })
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              padding: "16px 26px 0"
            },
            children: cats.map(([ic, name], i) => /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 5,
                  opacity: i === 0 ? 1 : 0.6,
                  paddingBottom: 9,
                  borderBottom: `2px solid ${i === 0 ? c.ink : "transparent"}`
                },
                children: [
                  /* @__PURE__ */ jsx(Icon, { d: ICONS[ic], size: 24, color: c.ink }),
                  /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 400, color: c.ink }, children: name })
                ]
              },
              name
            ))
          }
        )
      ]
    }
  );
}
function TabBar({ accent, c }) {
  const tabs = [
    ["search", "Explore"],
    ["heart", "Wishlists"],
    ["trips", "Trips"],
    ["inbox", "Inbox"],
    ["user", "Profile"]
  ];
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 86,
        background: c.bar,
        borderTop: `1px solid ${c.hair}`,
        zIndex: 2,
        display: "flex",
        justifyContent: "space-around",
        paddingTop: 9
      },
      children: tabs.map(([ic, name], i) => /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            width: 64
          },
          children: [
            /* @__PURE__ */ jsx(Icon, { d: ICONS[ic], size: 24, color: i === 0 ? accent : c.muted }),
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  fontSize: 11,
                  fontWeight: 400,
                  color: i === 0 ? c.ink : c.muted
                },
                children: name
              }
            )
          ]
        },
        name
      ))
    }
  );
}
function BuiltInFeed({ c }) {
  return /* @__PURE__ */ jsx("div", { style: { padding: `${HEADER_H + 22}px 24px 120px`, background: c.bg }, children: LISTINGS.map((l, i) => /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx(ListingCard, { l, i, c }),
    i === 1 ? /* @__PURE__ */ jsx(FeesNotice, { c }) : null
  ] }, l.title)) });
}
function PhoneBody({
  children,
  c
}) {
  const btn = (side, top, h) => /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "absolute",
        [side]: -3,
        top,
        width: 4,
        height: h,
        borderRadius: 2,
        background: c.dark ? "#2C2C30" : "#B8B8BE"
      }
    }
  );
  return /* @__PURE__ */ jsxs("div", { style: { position: "relative", width: BW, height: BH }, children: [
    btn("left", 150, 32),
    btn("left", 210, 62),
    btn("left", 284, 62),
    btn("right", 236, 98),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          borderRadius: 68,
          background: c.dark ? "#0B0B0C" : "#E6E6EA",
          boxShadow: c.dark ? "inset 0 0 0 2px #3A3A3E, inset 0 0 0 3.5px #18181A" : "inset 0 0 0 2px #C9C9CE, inset 0 0 0 3.5px #F6F6F8"
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: BEZEL,
          top: BEZEL,
          width: SW,
          height: SH,
          borderRadius: 56,
          overflow: "hidden",
          background: c.bg
        },
        children: [
          children,
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                top: 11,
                left: (SW - 126) / 2,
                width: 126,
                height: 37,
                borderRadius: 19,
                background: "#000",
                zIndex: 5
              }
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                bottom: 8,
                left: (SW - 136) / 2,
                width: 136,
                height: 5,
                borderRadius: 3,
                background: c.ink,
                zIndex: 5
              }
            }
          )
        ]
      }
    )
  ] });
}
function PhoneScroll({
  src,
  stops = [930],
  label = "Find your next stay in two taps.",
  labelAccent = "two taps.",
  eyebrow = "remocn for iOS",
  children,
  accent = "#3B5BFD",
  speed = 1,
  theme = "light",
  ground,
  groundParams
}) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const f = frame * speed;
  const blurId = `${useId().replace(/[^a-zA-Z0-9_-]/g, "")}mb`;
  const dark = theme === "dark";
  const c = appColors(dark);
  const tall = height > width;
  const hasLabel = Boolean(label);
  const k = tall ? height * 0.6 / BH : height * 0.9 / BH;
  const phoneCx = tall || !hasLabel ? width / 2 : width * 0.33;
  const phoneCy = tall && hasLabel ? height * 0.63 : height / 2;
  const rise = spring({ frame: f, fps, config: HEAVY });
  const level = spring({ frame: f - 6, fps, config: HEAVY });
  const ty = (1 - rise) * height * 0.95;
  const rot = -8 * (1 - level);
  const y = scrollAt(f, stops, fps);
  const v = Math.abs(y - scrollAt(f - speed, stops, fps));
  const blur = Math.min(9, v * 0.09);
  const flick = Math.max(
    0,
    Math.min(stops.length - 1, Math.floor((f - FLICK_START + 4) / SEG))
  );
  const fl = f - (FLICK_START + flick * SEG);
  const prev = flick === 0 ? 0 : stops[flick - 1];
  const dist = stops[flick] - prev;
  const d0 = (dist + Math.sign(dist) * Math.min(26, Math.abs(dist) * 0.035)) / (TAU + DRAG / 2) * DRAG / 2;
  const dragT = interpolate(fl, [PRESS, PRESS + DRAG], [0, 1], clamp);
  const dotY = SH * 0.74 - d0 * 0.55 * dragT * dragT;
  const dotIn = interpolate(fl, [0, 4], [0, 1], clamp);
  const dotOut = interpolate(
    fl,
    [PRESS + DRAG, PRESS + DRAG + 6],
    [1, 0],
    clamp
  );
  const press = spring({ frame: fl, fps, config: CARD });
  const dotScale = interpolate(press, [0, 1], [1.3, 0.96]) * interpolate(fl, [PRESS + DRAG, PRESS + DRAG + 6], [1, 1.25], clamp);
  const typeIn = (d) => interpolate(f, [16 + d, 32 + d], [0, 1], { ...clamp, easing: ENTER });
  const eyeIn = interpolate(f, [12, 26], [0, 1], { ...clamp, easing: LIGHT });
  const push = interpolate(f, [0, 120], [1, 1.03], clamp);
  const content = children ? /* @__PURE__ */ jsx("div", { style: { width: SW }, children }) : src ? /* @__PURE__ */ jsx(Img, { src, style: { width: SW, display: "block" } }) : /* @__PURE__ */ jsx(BuiltInFeed, { c });
  const split = labelAccent && label.endsWith(labelAccent) ? [label.slice(0, label.length - labelAccent.length), labelAccent] : [label, ""];
  const ink = dark ? "#F4F2EE" : "#16161A";
  const sub = dark ? "rgba(244,242,238,0.58)" : "rgba(22,22,26,0.55)";
  const headSize = tall ? width * 0.105 : height * 0.088;
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        fontFamily: fontFamily3,
        overflow: "hidden",
        WebkitFontSmoothing: "antialiased"
      },
      children: [
        /* @__PURE__ */ jsx(
          GshGround,
          {
            preset: ground ?? (dark ? "hearth" : "paper-crease"),
            params: groundParams,
            timeOffset: dark ? 2 : 4,
            timeScale: 0.3
          }
        ),
        /* @__PURE__ */ jsx(
          AbsoluteFill,
          {
            style: {
              background: dark ? "rgba(4,3,3,0.34)" : "rgba(246,244,240,0.28)"
            }
          }
        ),
        /* @__PURE__ */ jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, children: /* @__PURE__ */ jsx("filter", { id: blurId, x: "0", y: "-10%", width: "100%", height: "120%", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: `0 ${blur.toFixed(2)}` }) }) }),
        /* @__PURE__ */ jsxs(
          AbsoluteFill,
          {
            style: { transform: `scale(${push})`, transformOrigin: "50% 50%" },
            children: [
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: phoneCx - BW / 2,
                    top: phoneCy - BH / 2,
                    width: BW,
                    height: BH,
                    transform: `translateY(${ty}px) scale(${k}) rotate(${rot}deg)`,
                    transformOrigin: "50% 50%"
                  },
                  children: [
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          inset: 0,
                          borderRadius: 68,
                          boxShadow: dark ? "0 2px 6px rgba(0,0,0,0.5), 0 30px 80px -20px rgba(0,0,0,0.7)" : "0 2px 6px rgba(40,32,24,0.12), 0 30px 80px -20px rgba(40,32,24,0.3)"
                        }
                      }
                    ),
                    /* @__PURE__ */ jsxs(PhoneBody, { c, children: [
                      /* @__PURE__ */ jsx(
                        "div",
                        {
                          style: {
                            position: "absolute",
                            left: 0,
                            top: 0,
                            width: SW,
                            transform: `translateY(${-y}px)`,
                            filter: blur > 0.4 ? `url(#${blurId})` : void 0
                          },
                          children: content
                        }
                      ),
                      !children && !src ? /* @__PURE__ */ jsxs(Fragment, { children: [
                        /* @__PURE__ */ jsx(
                          AppHeader,
                          {
                            scrolled: interpolate(y, [0, 60], [0, 1], clamp),
                            c
                          }
                        ),
                        /* @__PURE__ */ jsx(TabBar, { accent, c })
                      ] }) : null,
                      /* @__PURE__ */ jsx(
                        "div",
                        {
                          style: {
                            position: "absolute",
                            left: SW * 0.56 - 21,
                            top: dotY - 21,
                            width: 42,
                            height: 42,
                            borderRadius: 21,
                            background: "rgba(30,30,36,0.22)",
                            boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.9), 0 2px 8px rgba(0,0,0,0.2)",
                            opacity: f >= FLICK_START ? dotIn * dotOut : 0,
                            transform: `scale(${dotScale})`,
                            zIndex: 6
                          }
                        }
                      )
                    ] })
                  ]
                }
              ),
              hasLabel ? /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    ...tall ? {
                      left: width * 0.08,
                      right: width * 0.08,
                      top: height * 0.07,
                      textAlign: "center"
                    } : {
                      left: width * 0.56,
                      width: width * 0.37,
                      top: 0,
                      bottom: 0
                    },
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center"
                  },
                  children: [
                    eyebrow ? /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          fontSize: Math.max(height * 0.026, headSize * 0.26),
                          fontWeight: 400,
                          color: sub,
                          marginBottom: headSize * 0.32,
                          opacity: eyeIn,
                          transform: `translateY(${(1 - eyeIn) * 10}px)`
                        },
                        children: eyebrow
                      }
                    ) : null,
                    /* @__PURE__ */ jsx("div", { style: { overflow: "hidden", paddingBottom: headSize * 0.12 }, children: /* @__PURE__ */ jsxs(
                      "div",
                      {
                        style: {
                          fontSize: headSize,
                          lineHeight: 1.04,
                          fontWeight: 300,
                          letterSpacing: "-0.035em",
                          color: ink,
                          textWrap: "balance",
                          transform: `translateY(${(1 - typeIn(0)) * 105}%)`
                        },
                        children: [
                          split[0],
                          split[1] ? /* @__PURE__ */ jsx(
                            "span",
                            {
                              style: {
                                fontFamily: serifFamily,
                                fontStyle: "italic",
                                fontWeight: 400,
                                letterSpacing: "-0.01em",
                                fontSize: headSize * 1.08,
                                display: "inline-block",
                                opacity: typeIn(6),
                                transform: `translateY(${(1 - typeIn(6)) * 30}%)`
                              },
                              children: split[1]
                            }
                          ) : null
                        ]
                      }
                    ) })
                  ]
                }
              ) : null
            ]
          }
        )
      ]
    }
  );
}
export {
  PhoneScroll
};
