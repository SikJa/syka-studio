/*
 * Tilt Settle List: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/tilt-settle-list
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Geist Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Figtree
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Figtree", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:GeistMono
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("GeistMono", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/tilt-settle-list/index.tsx
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { GshGround } from "./isla/gsh";
import { jsx, jsxs } from "react/jsx-runtime";
var figtree = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var mono = loadFont2("normal", { weights: ["400"], subsets: ["latin"] });
var THEMES = {
  dark: {
    ink: "#eefaf5",
    sub: "rgba(238,250,245,0.56)",
    faint: "rgba(238,250,245,0.34)",
    accent: "#6ff0c0",
    ground: "polar",
    groundParams: void 0,
    card: "linear-gradient(180deg, rgba(30,36,38,0.94) 0%, rgba(15,19,21,0.94) 100%)",
    cardLine: "rgba(255,255,255,0.07)",
    cardTop: "rgba(255,255,255,0.08)",
    track: "rgba(255,255,255,0.14)",
    divider: "rgba(255,255,255,0.1)",
    play: "#f4fbf8",
    playIcon: "#0b1512",
    shadowRgb: "0,6,6",
    shadowK: 1
  },
  light: {
    ink: "#13151c",
    sub: "rgba(19,21,28,0.56)",
    faint: "rgba(19,21,28,0.3)",
    accent: "#3552ff",
    ground: "glasswork",
    groundParams: { seed: 3 },
    card: "linear-gradient(180deg, #ffffff 0%, #f7f8fb 100%)",
    cardLine: "rgba(19,21,40,0.07)",
    cardTop: "rgba(255,255,255,1)",
    track: "rgba(19,21,40,0.1)",
    divider: "rgba(19,21,40,0.08)",
    play: "#13151c",
    playIcon: "#ffffff",
    shadowRgb: "30,36,80",
    shadowK: 0.45
  }
};
var DEFAULT_LINES = [
  "Open on the product",
  "Type the headline",
  "Zoom blur to the demo",
  "Show the editor",
  "Cut to pricing",
  "Fan the formats",
  "Land the logo",
  "Fade to the URL"
];
var DEFAULT_ROWS = [
  {
    title: "Text Reveal",
    meta: "1.2k renders",
    src: "templates/brand-guidelines/ceramics.jpg"
  },
  {
    title: "Logo Orbit",
    meta: "980 renders",
    src: "templates/launch-anything/earth.jpg"
  },
  { title: "Card Fan", meta: "740 renders", src: "reel/reel-2.jpg" }
];
var BEATS = [
  { id: "title", at: -6 },
  { id: "card", at: -2 },
  { id: "lines", at: 10 },
  { id: "rows", at: 30 },
  { id: "step", at: 24 },
  { id: "end", at: 126 }
];
var beat = (id) => BEATS.find((b) => b.id === id)?.at ?? 0;
var STEP = 14;
var VISIBLE = 6;
var ROW_TIMES = [0, 6, 11];
var EASE_ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var EASE_MOVE = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_CAMERA = Easing.bezier(0.87, 0, 0.13, 1);
var SPRING_SWING = { mass: 1, damping: 17, stiffness: 110 };
var SPRING_HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var SPRING_CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var SPRING_CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function Reveal({
  frame,
  at,
  children
}) {
  const p = interpolate(frame, [at, at + 12], [0, 1], {
    ...CLAMP,
    easing: EASE_ENTER
  });
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        overflow: "hidden",
        padding: "0.04em 0.04em 0.16em",
        margin: "-0.04em -0.04em -0.16em"
      },
      children: /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            transform: `translateY(${(1 - p) * 140}%)`,
            filter: `blur(${(1 - p) * 4}px)`
          },
          children
        }
      )
    }
  );
}
function TiltSettleList({
  title = "Your top scenes",
  accentWord = 1,
  heroTitle = "Zoom Blur",
  heroMeta = "Transition · 2.4k renders",
  heroSrc,
  lines = DEFAULT_LINES,
  rows,
  theme = "dark",
  accent,
  ink,
  ground,
  groundParams
}) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useVideoConfig();
  const t = THEMES[theme];
  const light = theme === "light";
  const fg = ink ?? t.ink;
  const acc = accent ?? t.accent;
  const preset = ground ?? (groundParams ? void 0 : t.ground);
  const gParams = groundParams ?? (ground ? void 0 : t.groundParams);
  const portrait = H > W;
  const S = Math.min(W, H);
  const k = t.shadowK;
  const cover = heroSrc ?? staticFile("templates/launch-anything/horizon.jpg");
  const list = (rows ?? DEFAULT_ROWS.map((r) => ({ ...r, src: staticFile(r.src ?? "") }))).slice(0, 4);
  const titleSize = portrait ? W * 0.085 : W * 0.046;
  const titleY = portrait ? H * 0.09 : H * 0.115;
  const cardW = portrait ? W * 0.88 : W * 0.55;
  const cardH = portrait ? H * 0.42 : H * 0.66;
  const cardX = portrait ? W * 0.06 : W * 0.035;
  const cardY = portrait ? H * 0.16 : H * 0.235;
  const pad = S * 0.04;
  const coverS = portrait ? cardW * 0.42 : cardH * 0.56;
  const lineSize = portrait ? W * 0.036 : S * 0.04;
  const lineH = lineSize * 1.42;
  const swing = spring({
    frame: frame - beat("card"),
    fps,
    config: SPRING_SWING
  });
  const swingPrev = spring({
    frame: frame - beat("card") - 1,
    fps,
    config: SPRING_SWING
  });
  const fly = 1 - swing;
  const mb = Math.min(10, Math.abs(swing - swingPrev) * H * 0.5 * 0.1);
  const settleRY = portrait ? 0 : 12;
  const settleRX = portrait ? 6 : 3;
  const rz = -16 * fly;
  const rx = settleRX + 40 * fly;
  const ry = settleRY - 18 * fly;
  const ty = H * 0.5 * fly;
  const tx = -W * 0.06 * fly;
  const sc = 1 + 0.12 * fly;
  const push = interpolate(frame, [0, beat("end")], [1, 1.04], {
    ...CLAMP,
    easing: EASE_CAMERA
  });
  const steps = Math.max(
    0,
    Math.min(lines.length - 1, Math.floor((frame - beat("step")) / STEP) + 1)
  );
  const scrollP = spring({
    frame: frame - (beat("step") + (steps - 1) * STEP),
    fps,
    config: SPRING_HEAVY
  });
  const maxScroll = Math.max(0, lines.length - VISIBLE);
  const scrollTo = Math.min(maxScroll, Math.max(0, steps - 1));
  const scrollFrom = Math.min(maxScroll, Math.max(0, steps - 2));
  const scrollIdx = scrollFrom + (scrollTo - scrollFrom) * scrollP;
  const progress = interpolate(frame, [0, beat("end")], [0.08, 0.72], {
    ...CLAMP,
    easing: EASE_MOVE
  });
  const listX = portrait ? W * 0.08 : W * 0.635;
  const listW = portrait ? W * 0.84 : W * 0.32;
  const listY = portrait ? H * 0.63 : H * 0.33;
  const rowH = portrait ? H * 0.085 : H * 0.15;
  const thumb = portrait ? W * 0.13 : S * 0.085;
  const rowTitle = portrait ? W * 0.045 : S * 0.033;
  const rowMeta = portrait ? W * 0.032 : S * 0.024;
  const rankW = portrait ? W * 0.07 : S * 0.05;
  const playS = portrait ? W * 0.085 : S * 0.056;
  const titleWords = title.split(" ");
  const fmt = (s) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      GshGround,
      {
        preset,
        params: gParams,
        timeOffset: light ? 2 : 4,
        timeScale: 0.7
      }
    ),
    /* @__PURE__ */ jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": true, children: /* @__PURE__ */ jsx("filter", { id: "tsl-mb", x: "-20%", y: "-30%", width: "140%", height: "160%", children: /* @__PURE__ */ jsx("feGaussianBlur", { stdDeviation: `${mb * 0.3} ${mb}` }) }) }),
    /* @__PURE__ */ jsxs(AbsoluteFill, { style: { transform: `scale(${push})` }, children: [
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
            columnGap: "0.24em",
            fontFamily: figtree.fontFamily,
            fontWeight: 300,
            fontSize: titleSize,
            letterSpacing: "-0.04em",
            lineHeight: 1.1,
            color: fg
          },
          children: titleWords.map((word, i) => {
            const s = beat("title") + i * 3;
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
                  padding: "0.04em 0.04em 0.16em",
                  margin: "-0.04em -0.04em -0.16em"
                },
                children: /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      display: "inline-block",
                      transform: `translateY(${(1 - p) * 140}%)`,
                      filter: `blur(${(1 - p) * 6}px)`,
                      color: i === accentWord ? acc : void 0,
                      fontWeight: i === accentWord ? 400 : 300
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
      /* @__PURE__ */ jsx(AbsoluteFill, { style: { perspective: portrait ? 2e3 : 1300 }, children: /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            left: cardX,
            top: cardY,
            width: cardW,
            height: cardH,
            borderRadius: S * 0.034,
            backgroundImage: t.card,
            boxShadow: `inset 0 1px 0 ${t.cardTop}, inset 0 0 0 1px ${t.cardLine}, 0 2px 6px rgba(${t.shadowRgb},${0.3 * k}), 0 ${S * 0.04}px ${S * 0.1}px rgba(${t.shadowRgb},${0.4 * k}), 0 ${S * 0.1}px ${S * 0.24}px rgba(${t.shadowRgb},${0.4 * k})`,
            transformOrigin: "30% 100%",
            transform: `translate(${tx}px, ${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${sc})`,
            filter: mb > 0.4 ? "url(#tsl-mb)" : void 0,
            overflow: "hidden",
            fontFamily: figtree.fontFamily,
            color: fg
          },
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: pad,
                  top: pad,
                  width: coverS,
                  height: coverS,
                  borderRadius: S * 0.016,
                  overflow: "hidden",
                  boxShadow: `0 ${S * 0.012}px ${S * 0.03}px rgba(${t.shadowRgb},${0.4 * k})`
                },
                children: [
                  /* @__PURE__ */ jsx(
                    Img,
                    {
                      src: cover,
                      style: {
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block"
                      }
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        inset: 0,
                        borderRadius: "inherit",
                        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)"
                      }
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: pad,
                  top: pad + coverS + pad * 0.6,
                  width: coverS
                },
                children: [
                  /* @__PURE__ */ jsx(Reveal, { frame, at: beat("lines") - 2, children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        fontSize: lineSize * 1.12,
                        fontWeight: 400,
                        letterSpacing: "-0.025em",
                        lineHeight: 1.15
                      },
                      children: heroTitle
                    }
                  ) }),
                  /* @__PURE__ */ jsx(Reveal, { frame, at: beat("lines"), children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        fontSize: lineSize * 0.74,
                        fontWeight: 300,
                        color: t.sub,
                        marginTop: lineSize * 0.2,
                        whiteSpace: "nowrap"
                      },
                      children: heroMeta
                    }
                  ) })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  left: pad * 2 + coverS,
                  right: pad,
                  top: pad,
                  height: lineH * VISIBLE,
                  overflow: "hidden",
                  maskImage: "linear-gradient(180deg, transparent 0%, #000 16%, #000 100%)"
                },
                children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      transform: `translateY(${-scrollIdx * lineH}px)`
                    },
                    children: lines.map((line, i) => {
                      const on = interpolate(
                        frame,
                        [
                          beat("step") + (i - 1) * STEP,
                          beat("step") + (i - 1) * STEP + 6,
                          beat("step") + i * STEP,
                          beat("step") + i * STEP + 6
                        ],
                        [0, 1, 1, i === lines.length - 1 ? 1 : 0],
                        { ...CLAMP, easing: EASE_MOVE }
                      );
                      return /* @__PURE__ */ jsx(
                        "div",
                        {
                          style: {
                            height: lineH,
                            display: "flex",
                            alignItems: "center"
                          },
                          children: /* @__PURE__ */ jsx(Reveal, { frame, at: beat("lines") + i * 2, children: /* @__PURE__ */ jsx(
                            "div",
                            {
                              style: {
                                fontSize: lineSize,
                                fontWeight: 300,
                                letterSpacing: "-0.02em",
                                whiteSpace: "nowrap",
                                color: fg,
                                opacity: 0.34 + 0.66 * on
                              },
                              children: line
                            }
                          ) })
                        },
                        line
                      );
                    })
                  }
                )
              }
            ),
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  left: pad * 2 + coverS,
                  right: pad,
                  bottom: pad,
                  fontFamily: mono.fontFamily,
                  fontSize: Math.max(S * 0.022, lineSize * 0.6),
                  color: t.sub
                },
                children: [
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      style: {
                        height: Math.max(3, S * 5e-3),
                        borderRadius: 99,
                        backgroundColor: t.track,
                        position: "relative"
                      },
                      children: [
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              position: "absolute",
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: `${progress * 100}%`,
                              borderRadius: 99,
                              backgroundColor: fg
                            }
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              position: "absolute",
                              left: `${progress * 100}%`,
                              top: "50%",
                              width: S * 0.016,
                              height: S * 0.016,
                              marginLeft: -S * 8e-3,
                              marginTop: -S * 8e-3,
                              borderRadius: 99,
                              backgroundColor: fg
                            }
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
                        marginTop: S * 0.014
                      },
                      children: [
                        /* @__PURE__ */ jsx("span", { children: fmt(progress * 6) }),
                        /* @__PURE__ */ jsxs("span", { children: [
                          "-",
                          fmt(6 - progress * 6)
                        ] })
                      ]
                    }
                  )
                ]
              }
            )
          ]
        }
      ) }),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: listX,
            top: listY,
            width: listW,
            fontFamily: figtree.fontFamily,
            color: fg
          },
          children: list.map((row, i) => {
            const at = beat("rows") + (ROW_TIMES[i] ?? i * 5);
            const slide = spring({
              frame: frame - at,
              fps,
              config: SPRING_CARD
            });
            const thumbP = spring({
              frame: frame - at - 2,
              fps,
              config: SPRING_CHIP
            });
            const playP = spring({
              frame: frame - at - 6,
              fps,
              config: SPRING_CHIP
            });
            const divider = interpolate(frame, [at + 4, at + 18], [0, 1], {
              ...CLAMP,
              easing: EASE_MOVE
            });
            return /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "relative",
                  height: rowH,
                  display: "flex",
                  alignItems: "center",
                  gap: S * 0.022,
                  transform: `translateX(${(1 - slide) * S * 0.16}px)`,
                  opacity: Math.min(1, slide * 2.5)
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        width: rankW,
                        flexShrink: 0,
                        fontFamily: mono.fontFamily,
                        fontSize: rowTitle,
                        color: t.sub,
                        textAlign: "right"
                      },
                      children: i + 2
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        width: thumb,
                        height: thumb,
                        flexShrink: 0,
                        borderRadius: thumb * 0.16,
                        overflow: "hidden",
                        transform: `scale(${thumbP})`,
                        boxShadow: `0 ${thumb * 0.08}px ${thumb * 0.2}px rgba(${t.shadowRgb},${0.4 * k}), inset 0 0 0 1px rgba(255,255,255,0.1)`
                      },
                      children: /* @__PURE__ */ jsx(
                        Img,
                        {
                          src: row.src ?? cover,
                          style: {
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block"
                          }
                        }
                      )
                    }
                  ),
                  /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
                    /* @__PURE__ */ jsx(Reveal, { frame, at: at + 3, children: /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          fontSize: rowTitle,
                          fontWeight: 400,
                          letterSpacing: "-0.02em",
                          lineHeight: 1.15,
                          whiteSpace: "nowrap"
                        },
                        children: row.title
                      }
                    ) }),
                    /* @__PURE__ */ jsx(Reveal, { frame, at: at + 5, children: /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          fontSize: rowMeta,
                          fontWeight: 300,
                          color: t.sub,
                          marginTop: rowMeta * 0.2,
                          whiteSpace: "nowrap"
                        },
                        children: row.meta
                      }
                    ) })
                  ] }),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        width: playS,
                        height: playS,
                        flexShrink: 0,
                        borderRadius: 99,
                        backgroundColor: t.play,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transform: `scale(${playP})`,
                        boxShadow: `0 ${playS * 0.1}px ${playS * 0.3}px rgba(${t.shadowRgb},${0.35 * k})`
                      },
                      children: /* @__PURE__ */ jsx(
                        "svg",
                        {
                          width: playS * 0.4,
                          height: playS * 0.4,
                          viewBox: "0 0 24 24",
                          "aria-hidden": true,
                          children: /* @__PURE__ */ jsx("path", { d: "M8 5.5v13l10.5-6.5z", fill: t.playIcon })
                        }
                      )
                    }
                  ),
                  i < list.length - 1 ? /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: rankW + S * 0.022,
                        right: 0,
                        bottom: 0,
                        height: 1,
                        backgroundColor: t.divider,
                        transformOrigin: "0 50%",
                        transform: `scaleX(${divider})`
                      }
                    }
                  ) : null
                ]
              },
              row.title
            );
          })
        }
      )
    ] })
  ] });
}
var index_default = TiltSettleList;
export {
  TiltSettleList,
  index_default as default
};
