/*
 * Pricing Reveal: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pricing-reveal
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Instrument Serif) y el cuadro lo da el playhead.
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

// fuente:InstrumentSerif
import { cargarFuente as cargarFuente3 } from "./isla/fuentes";
var loadFont3 = (estilo, opciones) => cargarFuente3("InstrumentSerif", estilo, opciones);
var fontFamily3 = loadFont3().fontFamily;

// ../references/remocn/registry/remocn/pricing-reveal/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { GshGround } from "./isla/gsh";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var geist = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var mono = loadFont2("normal", { weights: ["400"], subsets: ["latin"] });
var serif = loadFont3("normal", { weights: ["400"], subsets: ["latin"] });
var DEFAULT_PLANS = [
  {
    name: "Starter",
    price: 0,
    period: "/mo",
    description: "For side projects and your first launch video.",
    features: [
      "40 core components",
      "1080p renders",
      "Community templates",
      "MIT licensed source",
      "Discord support"
    ],
    cta: "Get started"
  },
  {
    name: "Pro",
    price: 29,
    was: 45,
    period: "/mo",
    description: "For solo builders shipping a launch every month.",
    features: [
      "Everything in Starter",
      "All 128 components",
      "4K renders, no watermark",
      "Premium launch templates",
      "Priority support"
    ],
    cta: "Start free trial",
    featured: true
  },
  {
    name: "Team",
    price: 79,
    period: "/mo",
    description: "For small teams reviewing cuts together.",
    features: [
      "Everything in Pro",
      "Up to 5 seats",
      "Shared brand tokens",
      "Review links with comments",
      "Invoice billing"
    ],
    cta: "Talk to sales"
  }
];
var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var LIGHT = Easing.bezier(0.22, 1, 0.36, 1);
var MOVE = Easing.bezier(0.65, 0, 0.35, 1);
var CAMERA = Easing.bezier(0.87, 0, 0.13, 1);
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var MORPH = { damping: 200 };
var B = {
  head: 0,
  cards: 6,
  stagger: 3,
  features: 16,
  lift: 30,
  strike: 36,
  roll: 42,
  press: 58,
  fill: 61,
  tag: 66
};
function palette(theme) {
  return theme === "dark" ? {
    text: "#f2f3f5",
    muted: "#a4a8b3",
    faint: "#6c707c",
    card: "rgba(14,15,20,0.84)",
    ring: "rgba(255,255,255,0.09)",
    rule: "rgba(255,255,255,0.07)",
    depth: "inset 0 1px 0 rgba(255,255,255,0.06), 0 30px 60px -24px rgba(0,0,0,0.7)",
    ink: "#f2f3f5",
    inkText: "#0b0c10",
    dark: true
  } : {
    text: "#16171b",
    muted: "#5d606a",
    faint: "#93959e",
    card: "#ffffff",
    ring: "rgba(22,23,27,0.07)",
    rule: "rgba(22,23,27,0.07)",
    depth: "0 1px 2px rgba(22,23,27,0.04), 0 18px 40px -18px rgba(22,23,27,0.18)",
    ink: "#16171b",
    inkText: "#ffffff",
    dark: false
  };
}
function withAlpha(hex, alpha) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.replace(/./g, (c) => c + c) : h.slice(0, 6);
  const n = Number.parseInt(full, 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${alpha})`;
}
function Check({ color }) {
  return /* @__PURE__ */ jsx("svg", { width: 18, height: 18, viewBox: "0 0 24 24", style: { flexShrink: 0 }, children: /* @__PURE__ */ jsx(
    "path",
    {
      d: "M5 12.5l4.2 4.2L19 7",
      fill: "none",
      stroke: color,
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function Arrow() {
  return /* @__PURE__ */ jsx("svg", { width: 16, height: 16, viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx(
    "path",
    {
      d: "M5 12h14M13 6l6 6-6 6",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function RollingNumber({
  value,
  frame,
  start,
  lineHeight
}) {
  return /* @__PURE__ */ jsx("span", { style: { display: "inline-flex", height: lineHeight }, children: value.split("").map((ch, i) => {
    const p = interpolate(
      frame,
      [start + i * 2, start + i * 2 + 14],
      [0, 1],
      { ...clamp, easing: LIGHT }
    );
    if (!/\d/.test(ch)) return /* @__PURE__ */ jsx("span", { children: ch }, `${ch}-${i}`);
    const pos = Number(ch) + (2 + i) * (1 - p);
    const shown = Math.round(pos);
    const off = pos - shown;
    return /* @__PURE__ */ jsx(
      "span",
      {
        style: {
          display: "inline-block",
          width: "0.6em",
          textAlign: "center",
          lineHeight: `${lineHeight}px`,
          opacity: 1 - Math.abs(off) * 0.9,
          transform: `translateY(${off * lineHeight * 0.18}px)`
        },
        children: shown % 10
      },
      `${ch}-${i}`
    );
  }) });
}
function pressScale(frame, at, fps) {
  const down = spring({ frame: frame - at, fps, config: CHIP });
  const up = spring({ frame: frame - at - 4, fps, config: CHIP });
  return 1 - 0.04 * (down - up);
}
function PlanCard({
  plan,
  index,
  pal,
  accent,
  currency,
  discountLabel,
  badgeLabel,
  frame,
  fps,
  width,
  height,
  compact
}) {
  const featured = !!plan.featured;
  const enterAt = B.cards + index * B.stagger;
  const rise = spring({ frame: frame - enterAt, fps, config: CARD });
  const fade = interpolate(frame, [enterAt, enterAt + 10], [0, 1], {
    ...clamp,
    easing: ENTER
  });
  const lift = spring({ frame: frame - B.lift, fps, config: HEAVY });
  const recede = featured ? 0 : spring({ frame: frame - B.lift, fps, config: MORPH });
  const strike = featured ? interpolate(frame, [B.strike, B.strike + 9], [0, 1], {
    ...clamp,
    easing: MOVE
  }) : 0;
  const settle = featured ? spring({ frame: frame - B.roll, fps, config: MORPH }) : 0;
  const fill = featured ? interpolate(frame, [B.fill, B.fill + 8], [0, 1], {
    ...clamp,
    easing: ENTER
  }) : 0;
  const tag = featured ? spring({ frame: frame - B.tag, fps, config: CHIP }) : 0;
  const press = featured ? pressScale(frame, B.press, fps) : 1;
  const hasWas = featured && plan.was !== void 0;
  const priceSize = compact ? 48 : 64;
  const lh = Math.round(priceSize * 1.04);
  const strap = 26;
  const blockH = hasWas || !compact ? lh + strap : lh;
  const oldScale = interpolate(settle, [0, 1], [1, 0.32]);
  const oldY = interpolate(settle, [0, 1], [strap, 0]);
  const liftY = featured ? -10 * lift : 6 * recede;
  const price = (value, faded = false) => /* @__PURE__ */ jsxs(
    "span",
    {
      style: {
        fontSize: priceSize,
        fontWeight: 300,
        letterSpacing: "-0.045em",
        lineHeight: `${lh}px`,
        fontVariantNumeric: "tabular-nums",
        color: faded ? pal.faint : pal.text
      },
      children: [
        currency,
        value
      ]
    }
  );
  const period = (o = 1) => /* @__PURE__ */ jsx(
    "span",
    {
      style: {
        fontFamily: mono.fontFamily,
        fontSize: 16,
        lineHeight: "20px",
        color: pal.faint,
        marginLeft: 10,
        marginBottom: 8,
        alignSelf: "flex-end",
        opacity: o,
        whiteSpace: "nowrap"
      },
      children: plan.period
    }
  );
  const priceBlock = /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "relative",
        height: blockH,
        width: compact ? 200 : void 0,
        flexShrink: 0
      },
      children: hasWas ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: oldY,
              transformOrigin: "0 0",
              transform: `scale(${oldScale})`,
              display: "flex",
              alignItems: "center",
              whiteSpace: "nowrap"
            },
            children: /* @__PURE__ */ jsxs("span", { style: { position: "relative" }, children: [
              price(plan.was, settle > 0.5),
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    position: "absolute",
                    left: -4,
                    top: "52%",
                    height: 3 / Math.max(0.4, oldScale),
                    width: `calc(${strike * 100}% + ${8 * strike}px)`,
                    background: accent,
                    borderRadius: 4,
                    transformOrigin: "0 50%"
                  }
                }
              )
            ] })
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: strap,
              display: "flex",
              alignItems: "center",
              opacity: interpolate(frame, [B.roll + 1, B.roll + 5], [0, 1], {
                ...clamp,
                easing: ENTER
              })
            },
            children: [
              /* @__PURE__ */ jsxs(
                "span",
                {
                  style: {
                    display: "inline-flex",
                    fontSize: priceSize,
                    fontWeight: 300,
                    letterSpacing: "-0.045em",
                    lineHeight: `${lh}px`,
                    fontVariantNumeric: "tabular-nums",
                    color: pal.text
                  },
                  children: [
                    /* @__PURE__ */ jsx("span", { style: { opacity: settle }, children: currency }),
                    /* @__PURE__ */ jsx(
                      RollingNumber,
                      {
                        value: String(plan.price),
                        frame,
                        start: B.roll + 2,
                        lineHeight: lh
                      }
                    )
                  ]
                }
              ),
              period(settle)
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              right: 0,
              top: -2,
              height: 28,
              padding: "0 9px",
              borderRadius: 6,
              background: accent,
              color: "#fff",
              fontSize: 16,
              lineHeight: "28px",
              whiteSpace: "nowrap",
              fontVariantNumeric: "tabular-nums",
              opacity: interpolate(tag, [0, 0.25], [0, 1], clamp),
              transformOrigin: "100% 50%",
              transform: `translateY(${(1 - tag) * -14}px) rotate(${(1 - tag) * -8 - 2}deg) scale(${0.8 + 0.2 * tag})`
            },
            children: discountLabel
          }
        )
      ] }) : /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            left: compact ? void 0 : 0,
            right: compact ? 0 : void 0,
            bottom: 0,
            display: "flex",
            alignItems: "center"
          },
          children: [
            price(plan.price),
            period()
          ]
        }
      )
    }
  );
  const button = /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        height: 46,
        borderRadius: 10,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        fontSize: 16,
        flexShrink: 0,
        background: featured ? fill > 0 ? accent : pal.ink : "transparent",
        color: featured ? fill > 0 ? "#fff" : pal.inkText : pal.text,
        boxShadow: featured ? `inset 0 1px 0 rgba(255,255,255,${0.18 * fill})` : `inset 0 0 0 1px ${pal.dark ? "rgba(255,255,255,0.14)" : "rgba(22,23,27,0.14)"}`,
        transform: `scale(${press})`
      },
      children: [
        plan.cta,
        featured ? /* @__PURE__ */ jsx(Arrow, {}) : null
      ]
    }
  );
  const ring = featured && lift > 0.01 ? `0 0 0 ${1 + 0.5 * lift}px ${withAlpha(accent, 0.25 + 0.75 * lift)}` : `0 0 0 1px ${pal.ring}`;
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "relative",
        width,
        height,
        flexShrink: 0,
        opacity: fade * (1 - 0.32 * recede),
        transform: `translateY(${(1 - rise) * 56 + liftY}px) scale(${(0.96 + 0.04 * rise) * (1 + 0.025 * (featured ? lift : -recede * 0.6))})`,
        zIndex: featured ? 2 : 1
      },
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "absolute",
            inset: 0,
            borderRadius: 18,
            background: pal.card,
            backdropFilter: pal.dark ? "blur(24px)" : void 0,
            boxShadow: `${ring}, ${pal.depth}`,
            padding: compact ? "22px 26px" : "24px 26px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: compact ? "row" : "column",
            alignItems: compact ? "center" : "stretch",
            gap: compact ? 24 : 0
          },
          children: [
            /* @__PURE__ */ jsxs("div", { style: { flex: compact ? 1 : void 0, minWidth: 0 }, children: [
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    fontSize: 22,
                    color: pal.text,
                    letterSpacing: "-0.01em"
                  },
                  children: [
                    plan.name,
                    featured ? /* @__PURE__ */ jsx(
                      "span",
                      {
                        style: {
                          fontFamily: mono.fontFamily,
                          fontSize: 16,
                          color: accent,
                          opacity: lift
                        },
                        children: badgeLabel
                      }
                    ) : null
                  ]
                }
              ),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    fontSize: 16,
                    lineHeight: 1.4,
                    color: pal.muted,
                    marginTop: 6,
                    height: compact ? void 0 : 45,
                    whiteSpace: compact ? "nowrap" : void 0,
                    overflow: compact ? "hidden" : void 0,
                    textOverflow: compact ? "ellipsis" : void 0,
                    textWrap: "pretty"
                  },
                  children: plan.description
                }
              )
            ] }),
            compact ? priceBlock : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("div", { style: { marginTop: 18 }, children: priceBlock }),
              /* @__PURE__ */ jsx("div", { style: { marginTop: 18 }, children: button }),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    height: 1,
                    background: pal.rule,
                    margin: "22px 0 12px",
                    flexShrink: 0
                  }
                }
              ),
              plan.features.map((feat, j) => {
                const a = spring({
                  frame: frame - (B.features + index * B.stagger + j * 2),
                  fps,
                  config: CARD
                });
                return /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      height: 30,
                      fontSize: 16,
                      color: pal.text,
                      opacity: interpolate(a, [0, 0.6], [0, 1], clamp),
                      transform: `translateY(${(1 - a) * 10}px)`,
                      whiteSpace: "nowrap"
                    },
                    children: [
                      /* @__PURE__ */ jsx(Check, { color: featured ? accent : pal.faint }),
                      feat
                    ]
                  },
                  feat
                );
              })
            ] })
          ]
        }
      )
    }
  );
}
function PricingReveal({
  plans = DEFAULT_PLANS,
  currency = "$",
  discountLabel = "−35% launch week",
  badgeLabel = "Most picked",
  eyebrow = "Billed monthly · cancel anytime",
  heading = "Simple pricing for every launch.",
  theme = "light",
  accent = "#3B5BFD",
  speed = 1,
  ground,
  groundParams
}) {
  const frame = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const tall = height > width;
  const W = tall ? 720 : 1280;
  const H = tall ? 1280 : 720;
  const u = Math.min(width / W, height / H);
  const pal = palette(theme);
  const head = interpolate(frame, [B.head, B.head + 16], [0, 1], {
    ...clamp,
    easing: ENTER
  });
  const meta = interpolate(frame, [B.head + 6, B.head + 20], [0, 1], {
    ...clamp,
    easing: LIGHT
  });
  const camera = interpolate(frame, [0, 100], [1.035, 1], {
    ...clamp,
    easing: CAMERA
  });
  const M = tall ? 48 : 72;
  const gap = tall ? 32 : 20;
  const cardW = tall ? W - M * 2 : (W - M * 2 - gap * 2) / 3;
  const fullH = tall ? 500 : 470;
  const compactH = 150;
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        fontFamily: geist.fontFamily,
        overflow: "hidden",
        WebkitFontSmoothing: "antialiased"
      },
      children: [
        /* @__PURE__ */ jsx(
          GshGround,
          {
            preset: ground ?? (pal.dark ? "earthshine" : "paper-crease"),
            params: groundParams,
            timeOffset: pal.dark ? 6 : 3,
            timeScale: 0.4
          }
        ),
        pal.dark ? null : /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: "rgba(240,238,234,0.38)" } }),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: (width - W * u) / 2,
              top: (height - H * u) / 2,
              width: W,
              height: H,
              transformOrigin: "0 0",
              transform: `scale(${u})`
            },
            children: /* @__PURE__ */ jsxs(
              AbsoluteFill,
              {
                style: {
                  transform: `scale(${camera})`,
                  transformOrigin: "50% 60%"
                },
                children: [
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: M,
                        right: M,
                        top: tall ? 96 : 58,
                        display: "flex",
                        flexDirection: tall ? "column" : "row",
                        alignItems: tall ? "flex-start" : "flex-end",
                        justifyContent: "space-between",
                        gap: tall ? 20 : 24
                      },
                      children: [
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              fontFamily: serif.fontFamily,
                              fontWeight: 400,
                              fontSize: tall ? 64 : 54,
                              lineHeight: 1.02,
                              letterSpacing: "-0.02em",
                              color: pal.text,
                              maxWidth: tall ? 560 : 720,
                              textWrap: "balance",
                              clipPath: "inset(-10% -5% -20% -5%)"
                            },
                            children: /* @__PURE__ */ jsx(
                              "div",
                              {
                                style: {
                                  transform: `translateY(${(1 - head) * 40}px)`,
                                  opacity: head
                                },
                                children: heading
                              }
                            )
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              fontFamily: mono.fontFamily,
                              fontSize: 16,
                              color: pal.muted,
                              paddingBottom: tall ? 0 : 8,
                              whiteSpace: "nowrap",
                              opacity: meta,
                              transform: `translateY(${(1 - meta) * 10}px)`
                            },
                            children: eyebrow
                          }
                        )
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        top: tall ? 340 : 186,
                        left: M,
                        right: M,
                        display: "flex",
                        flexDirection: tall ? "column" : "row",
                        alignItems: "flex-start",
                        gap
                      },
                      children: plans.map((plan, i) => {
                        const compact = tall && !plan.featured;
                        return /* @__PURE__ */ jsx(
                          PlanCard,
                          {
                            plan,
                            index: i,
                            pal,
                            accent,
                            currency,
                            discountLabel,
                            badgeLabel,
                            frame,
                            fps,
                            width: cardW,
                            height: compact ? compactH : fullH,
                            compact
                          },
                          plan.name
                        );
                      })
                    }
                  )
                ]
              }
            )
          }
        )
      ]
    }
  );
}
export {
  PricingReveal
};
