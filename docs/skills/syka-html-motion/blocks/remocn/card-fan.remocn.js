/*
 * Card Fan: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/card-fan
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Instrument Serif, Onest) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:GeistMono
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("GeistMono", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:InstrumentSerif
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("InstrumentSerif", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// fuente:Onest
import { cargarFuente as cargarFuente3 } from "./isla/fuentes";
var loadFont3 = (estilo, opciones) => cargarFuente3("Onest", estilo, opciones);
var fontFamily3 = loadFont3().fontFamily;

// ../references/remocn/registry/remocn/card-fan/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { GshGround } from "./isla/gsh";
import { jsx, jsxs } from "react/jsx-runtime";
var onest = loadFont3("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var serif = loadFont2("italic", { weights: ["400"], subsets: ["latin"] });
var mono = loadFont("normal", { weights: ["400"], subsets: ["latin"] });
var DEFAULT_CARDS = [
  {
    label: "Launch",
    color: "#e0583f",
    meta: "24 scenes · 1:12",
    glyph: "launch"
  },
  {
    label: "Changelog",
    color: "#3a9e7c",
    meta: "18 scenes · 0:48",
    glyph: "list"
  },
  {
    label: "Teaser",
    color: "#4a58c4",
    meta: "12 scenes · 0:21",
    glyph: "play"
  },
  {
    label: "Demo",
    color: "#34363d",
    meta: "31 scenes · 2:05",
    glyph: "cursor"
  }
];
var THEMES = {
  dark: {
    ink: "#eef6f4",
    sub: "rgba(238,246,244,0.6)",
    card: "#141618",
    cardInk: "#f1f4f3",
    cardSub: "rgba(241,244,243,0.52)",
    ring: "inset 0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.08)",
    ground: "riptide",
    groundParams: void 0,
    shadowRgb: "0,8,8",
    shadowK: 1
  },
  light: {
    ink: "#16171c",
    sub: "rgba(22,23,28,0.56)",
    card: "#fcfbf9",
    cardInk: "#16171c",
    cardSub: "rgba(22,23,28,0.5)",
    ring: "inset 0 0 0 1px rgba(0,0,0,0.06)",
    ground: "paper-crease",
    groundParams: void 0,
    shadowRgb: "26,30,60",
    shadowK: 0.5
  }
};
var BEATS = [
  { id: "title", at: 0 },
  { id: "drop", at: 4 },
  { id: "fan", at: 18 },
  { id: "pick", at: 60 },
  { id: "caption", at: 72 },
  { id: "end", at: 132 }
];
var beat = (id) => BEATS.find((b) => b.id === id)?.at ?? 0;
var EASE_ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var EASE_CAMERA = Easing.bezier(0.87, 0, 0.13, 1);
var SPRING_CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var SPRING_HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var SPRING_MORPH = { damping: 200 };
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function shade(color, pct, to) {
  return `color-mix(in oklab, ${color} ${100 - pct}%, ${to})`;
}
function GlyphIcon({ glyph, size }) {
  const paths = {
    launch: "M7 17 17 7M9 7h8v8",
    list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
    play: "M8 5.5v13l10.5-6.5z",
    cursor: "M5.5 3.5 19 10l-6 2-2 6z",
    spark: "M12 3v5M12 16v5M3 12h5M16 12h5"
  };
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
      children: /* @__PURE__ */ jsx("path", { d: paths[glyph], vectorEffect: "non-scaling-stroke" })
    }
  );
}
function CardFan({
  title = "Your top formats",
  accentWord = 2,
  cards = DEFAULT_CARDS,
  pick = 0,
  caption = "Launch films are 41% of this month’s renders",
  theme = "dark",
  ink,
  ground,
  groundParams
}) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = THEMES[theme];
  const light = theme === "light";
  const fg = ink ?? t.ink;
  const preset = ground ?? (groundParams ? void 0 : t.ground);
  const gParams = groundParams ?? t.groundParams;
  const portrait = H > W;
  const N = Math.max(2, Math.min(6, cards.length));
  const list = cards.slice(0, N);
  const pickIdx = Math.min(Math.max(0, pick), N - 1);
  const cx = W / 2;
  const cardW = portrait ? W * 0.44 : W * 0.2;
  const pad = cardW * 0.045;
  const coverS = cardW - pad * 2;
  const cardH = pad + coverS + cardW * 0.31;
  const radius = cardW * 0.075;
  const cy = portrait ? H * 0.53 : H * 0.575;
  const spread = portrait ? cardW * 0.3 : cardW * 0.6;
  const titleSize = portrait ? W * 0.092 : W * 0.052;
  const titleY = portrait ? H * 0.15 : H * 0.14;
  const capSize = portrait ? W * 0.04 : H * 0.034;
  const capY = portrait ? H * 0.865 : H * 0.92;
  const pull = portrait ? 0.8 : 0.45;
  const drop = spring({
    frame: frame - beat("drop"),
    fps,
    config: SPRING_HEAVY
  });
  const lift = spring({
    frame: frame - beat("pick"),
    fps,
    config: SPRING_CARD
  });
  const liftSettle = spring({
    frame: frame - beat("pick"),
    fps,
    config: SPRING_MORPH
  });
  const push = interpolate(frame, [0, beat("end")], [1, 1.035], {
    ...CLAMP,
    easing: EASE_CAMERA
  });
  const sway = Math.sin(frame / 24) * 2;
  const titleWords = title.split(" ");
  const capWords = caption.split(" ");
  const cardState = (j) => {
    const m = N - 1 - j;
    const open = spring({
      frame: frame - (beat("fan") + m * 3),
      fps,
      config: SPRING_CARD
    });
    const isFront = j === N - 1;
    const openX = cx + (j - (N - 1) / 2) * spread;
    const openY = cy + (portrait ? (j - (N - 1) / 2) * cardH * 0.1 : 0);
    const stackX = cx + m * 4;
    const stackY = cy + m * 3;
    let x = stackX + (openX - stackX) * open;
    let y = stackY + (openY - stackY) * open;
    let rz = (-3 - m * 1.5) * (1 - open) + (-9 + j * 2.2) * open;
    let ry = 3 * (1 - open) + (14 + sway) * open;
    let rx = 5 * open;
    let z = 0;
    let scale = 1;
    let blur = 0;
    let dim = 1;
    const fall = 1 - drop;
    y += fall * H * 0.7;
    rz += fall * 10;
    if (j === pickIdx) {
      const tx = x + (cx - x) * pull;
      x += (tx - x) * lift;
      y += -cardH * (portrait ? 0.1 : 0.12) * lift;
      rz += (-2 - rz) * liftSettle;
      ry += (4 - ry) * liftSettle;
      rx *= 1 - liftSettle;
      z = 140 * lift;
      scale = 1 + 0.1 * lift;
    } else {
      const side = j < pickIdx ? -1 : 1;
      x += side * cardW * (portrait ? 0.08 : 0.16) * lift;
      y += cardH * 0.06 * lift;
      z = -60 * lift;
      blur = 3 * Math.min(1, lift);
      dim = 1 - 0.3 * Math.min(1, lift);
    }
    const hidden = !isFront && frame < beat("drop") + 6;
    return { x, y, rz, ry, rx, z, scale, blur, dim, hidden };
  };
  const order = list.map((_, j) => j).sort(
    (a, b) => a === pickIdx && lift > 0.3 ? 1 : b === pickIdx && lift > 0.3 ? -1 : a - b
  );
  const k = t.shadowK;
  const shadow = `0 1px 2px rgba(${t.shadowRgb},${0.24 * k}), 0 ${cardH * 0.05}px ${cardH * 0.12}px rgba(${t.shadowRgb},${0.26 * k}), 0 ${cardH * 0.16}px ${cardH * 0.4}px rgba(${t.shadowRgb},${0.32 * k})`;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      GshGround,
      {
        preset,
        params: gParams,
        timeOffset: light ? 2.2 : 3,
        timeScale: 0.6
      }
    ),
    /* @__PURE__ */ jsxs(AbsoluteFill, { style: { transform: `scale(${push})` }, children: [
      /* @__PURE__ */ jsx(
        AbsoluteFill,
        {
          style: {
            perspective: portrait ? 2200 : 1400,
            perspectiveOrigin: `50% ${cy / H * 100}%`
          },
          children: order.map((j) => {
            const c = list[j];
            const s = cardState(j);
            if (s.hidden) return null;
            return /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: s.x - cardW / 2,
                  top: s.y - cardH / 2,
                  width: cardW,
                  height: cardH,
                  borderRadius: radius,
                  transform: `translateZ(${s.z}px) rotateX(${s.rx}deg) rotateY(${s.ry}deg) rotateZ(${s.rz}deg) scale(${s.scale})`,
                  filter: s.blur > 0.01 ? `blur(${s.blur}px) brightness(${s.dim})` : void 0,
                  boxShadow: shadow,
                  backgroundColor: t.card,
                  fontFamily: onest.fontFamily
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: pad,
                        top: pad,
                        width: coverS,
                        height: coverS,
                        borderRadius: radius - pad,
                        backgroundImage: `linear-gradient(160deg, ${shade(c.color, 18, "#fff")} 0%, ${c.color} 46%, ${shade(c.color, 38, "#000")} 100%)`,
                        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
                        color: "rgba(255,255,255,0.92)",
                        overflow: "hidden"
                      },
                      children: /* @__PURE__ */ jsx(
                        "div",
                        {
                          style: {
                            position: "absolute",
                            left: coverS * 0.09,
                            bottom: coverS * 0.09
                          },
                          children: /* @__PURE__ */ jsx(
                            GlyphIcon,
                            {
                              glyph: c.glyph ?? "spark",
                              size: coverS * 0.24
                            }
                          )
                        }
                      )
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: pad + cardW * 0.02,
                        right: pad,
                        top: pad + coverS + cardW * 0.06,
                        color: t.cardInk
                      },
                      children: [
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              fontSize: cardW * 0.1,
                              fontWeight: 400,
                              letterSpacing: "-0.025em",
                              lineHeight: 1.1,
                              whiteSpace: "nowrap"
                            },
                            children: c.label
                          }
                        ),
                        c.meta ? /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              marginTop: cardW * 0.025,
                              fontFamily: mono.fontFamily,
                              fontWeight: 400,
                              fontSize: Math.max(cardW * 0.066, H * 0.022),
                              letterSpacing: "-0.01em",
                              fontVariantNumeric: "tabular-nums",
                              whiteSpace: "nowrap",
                              color: t.cardSub
                            },
                            children: c.meta
                          }
                        ) : null
                      ]
                    }
                  )
                ]
              },
              `card-${c.label}-${j}`
            );
          })
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: 0,
            width: W,
            top: titleY - titleSize * 0.55,
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            columnGap: "0.24em",
            fontFamily: onest.fontFamily,
            fontWeight: 300,
            fontSize: titleSize,
            lineHeight: 1.1,
            letterSpacing: "-0.04em",
            color: fg
          },
          children: titleWords.map((word, i) => {
            const s = beat("title") + i * 3;
            const p = interpolate(frame, [s, s + 14], [0, 1], {
              ...CLAMP,
              easing: EASE_ENTER
            });
            const accent = i === accentWord;
            return /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  display: "inline-block",
                  overflow: "hidden",
                  padding: "0.04em 0.08em 0.18em",
                  margin: "-0.04em -0.08em -0.18em"
                },
                children: /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      display: "inline-block",
                      transform: `translateY(${(1 - p) * 120}%)`,
                      fontFamily: accent ? serif.fontFamily : void 0,
                      fontStyle: accent ? "italic" : void 0,
                      fontWeight: 400,
                      fontSize: accent ? "1.12em" : void 0,
                      letterSpacing: accent ? "-0.02em" : void 0,
                      lineHeight: 1
                    },
                    children: word
                  }
                )
              },
              `${word}-${i}`
            );
          })
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: W * 0.08,
            width: W * 0.84,
            top: capY - capSize * 0.6,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: "0.26em",
            fontFamily: onest.fontFamily,
            fontWeight: 300,
            fontSize: capSize,
            letterSpacing: "-0.01em",
            fontVariantNumeric: "tabular-nums",
            color: t.sub
          },
          children: capWords.map((word, i) => {
            const s = beat("caption") + i * 2;
            const p = interpolate(frame, [s, s + 12], [0, 1], {
              ...CLAMP,
              easing: EASE_ENTER
            });
            return /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  display: "inline-block",
                  overflow: "hidden",
                  padding: "0.04em 0.04em 0.18em",
                  margin: "-0.04em -0.04em -0.18em"
                },
                children: /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      display: "inline-block",
                      transform: `translateY(${(1 - p) * 120}%)`,
                      color: /\d/.test(word) ? fg : void 0
                    },
                    children: word
                  }
                )
              },
              `${word}-${i}`
            );
          })
        }
      )
    ] })
  ] });
}
var index_default = CardFan;
export {
  CardFan,
  index_default as default
};
