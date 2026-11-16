/*
 * Block City: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/block-city
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Sora) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Sora
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Sora", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/block-city/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: sora } = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
var EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
var RISE = Easing.bezier(0.3, 1.18, 0.5, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var COLS = 20;
var ROWS = 12;
var CELL = 52;
var FOOT = 37;
var CAM = [
  [0, 76, -90, -150, 20, 260, 760],
  [112, 70, -76, 200, 60, -140, 900],
  [140, 69, -72, 220, 50, -170, 940],
  [210, 52, -20, 20, -110, -300, 1300]
];
var T_HERO = 112;
var T_LABEL = 178;
var FLUTED = [
  [29, 42, 143],
  [47, 123, 255],
  [255, 122, 61],
  [255, 226, 196]
];
var PALETTES = {
  dark: {
    bg: [6, 6, 9],
    haze: [22, 23, 30],
    top: [92, 92, 98],
    side: [38, 38, 43],
    ground: "#0E0E10",
    line: "rgba(255,255,255,0.05)",
    fg: "#F3F2EF",
    muted: "#8B8A90",
    lead: "rgba(255,255,255,0.35)",
    sky: "rgba(47,123,255,0.10)",
    dusk: "rgba(29,42,143,0.32)",
    ring: "rgba(6,6,9,0.9)",
    spill: 0.2,
    grain: 0.06
  },
  light: {
    bg: [245, 244, 240],
    haze: [240, 238, 233],
    top: [255, 255, 253],
    side: [228, 224, 216],
    ground: "#EEECE6",
    line: "rgba(18,18,20,0.06)",
    fg: "#121214",
    muted: "#6E6C67",
    lead: "rgba(18,18,20,0.3)",
    sky: "rgba(255,255,255,0.9)",
    dusk: "rgba(255,226,196,0.55)",
    ring: "rgba(245,244,240,0.9)",
    spill: 0.12,
    grain: 0.04
  }
};
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
var mix = (a, b, k) => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k
];
var shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
var css = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
function heightAt(c, r, data) {
  const trend = data?.length ? (() => {
    const max = Math.max(...data);
    const v = data[Math.round(c / (COLS - 1) * (data.length - 1))];
    return max > 0 ? v / max : 0;
  })() : 0.22 + 0.78 * (c / (COLS - 1)) ** 1.7;
  const ripple = 0.66 + 0.34 * Math.sin(r * 0.85 + c * 0.45);
  const noise = 0.85 + hash(c * 31 + r * 7) * 0.3;
  return 12 + 190 * trend * ripple * noise;
}
function camAt(t) {
  let i = 0;
  while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
  const a = CAM[i];
  const b = CAM[i + 1];
  const k = interpolate(t, [a[0], b[0]], [0, 1], {
    ...CLAMP,
    easing: EASE_IO
  });
  const v = a.map((x, j) => x + (b[j] - x) * k);
  return {
    pitch: v[1],
    yaw: v[2],
    camX: v[3],
    camY: v[4],
    dolly: v[5],
    lens: v[6]
  };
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
              seed: 31,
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
var face = {
  position: "absolute",
  left: 0,
  top: 0,
  transformOrigin: "0 0"
};
function BlockCity({
  value = 340,
  prefix = "+",
  suffix = "%",
  caption = "renders",
  data,
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const u = height / 720;
  const pal = PALETTES[theme];
  const cam = camAt(t);
  const persp = cam.lens * u;
  const rad = Math.PI / 180;
  const cp = Math.cos(cam.pitch * rad);
  const sp = Math.sin(cam.pitch * rad);
  const cyw = Math.cos(cam.yaw * rad);
  const syw = Math.sin(cam.yaw * rad);
  const project = (x, y, z) => {
    const px = x - cam.camX * u;
    const py = y - cam.camY * u;
    const rx = px * cyw - py * syw;
    const ry = px * syw + py * cyw;
    const y2 = ry * cp - z * sp;
    const z2 = ry * sp + z * cp + cam.dolly * u;
    const s2 = persp / (persp - z2);
    return { x: width / 2 + rx * s2, y: height / 2 + y2 * s2, z: z2 };
  };
  const heroC = COLS - 3;
  const heroR = ROWS - 3;
  const tallest = Math.max(
    ...Array.from(
      { length: COLS * ROWS },
      (_, n) => heightAt(n % COLS, Math.floor(n / COLS), data)
    )
  );
  const heroH = tallest * 1.95 * u;
  const wave = interpolate(t, [0, 112], [5, COLS + 3], CLAMP);
  const heroP = interpolate(t, [T_HERO, T_HERO + 26], [0, 1], {
    ...CLAMP,
    easing: RISE
  });
  const heroTint = interpolate(t, [T_HERO - 4, T_HERO + 12], [0, 1], CLAMP);
  const blocks = [];
  const s = FOOT * u;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const bx = (c - (COLS - 1) / 2) * CELL * u;
      const by = (r - (ROWS - 1) / 2) * CELL * u;
      const target = heightAt(c, r, data) * u;
      const lead = (wave - c + 2.6 - hash(c * 5 + r * 3) * 0.9) / 2.6;
      const rise = RISE(Math.max(0, Math.min(1, lead)));
      const isHero = c === heroC && r === heroR;
      let h = Math.max(2 * u, target * rise);
      if (isHero) h = h + (heroH - target) * heroP;
      const pc = project(bx, by, h * 0.5);
      if (pc.z > persp * 0.86 || pc.y > height * 2) continue;
      const beyond = persp - pc.z - (persp - cam.dolly * u);
      const fog = interpolate(beyond, [-200 * u, 950 * u], [0, 0.88], CLAMP);
      const near = (c - heroC) ** 2 + (r - heroR) ** 2;
      const spill = isHero ? 0 : heroTint * pal.spill * Math.exp(-near / 5);
      const baseTop = isHero ? mix(pal.top, FLUTED[3], heroTint) : mix(pal.top, FLUTED[2], spill);
      const baseSide = mix(pal.side, FLUTED[2], spill * 0.8);
      const bg = pal.haze;
      const top = css(mix(baseTop, bg, fog));
      const sideLit = mix(shade(baseSide, 1.08), bg, fog);
      const sideFront = mix(shade(baseSide, 0.9), bg, fog);
      const sideDark = mix(shade(baseSide, 0.72), bg, fog);
      const heroFace = (k) => {
        const stops = FLUTED.map(
          (c2) => css(mix(mix(shade(pal.side, k), shade(c2, k), heroTint), bg, fog))
        );
        return `linear-gradient(180deg, ${stops[0]} 0%, ${stops[1]} 38%, ${stops[2]} 78%, ${stops[3]} 100%)`;
      };
      const ao = (c3) => `linear-gradient(180deg, ${css(mix(shade(c3, 0.72), bg, fog * 0.6))} 0%, ${css(c3)} ${Math.min(100, 40 * u * 100 / Math.max(h, 1))}%, ${css(c3)} 100%)`;
      blocks.push(
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              transformStyle: "preserve-3d",
              transform: `translate3d(${bx}px, ${by}px, 0px)`
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...face,
                    width: s,
                    height: h,
                    background: isHero ? heroFace(1.04) : ao(sideLit),
                    transform: `translate3d(${-s / 2}px, ${-s / 2}px, 0px) rotateZ(90deg) rotateX(90deg)`
                  }
                }
              ),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...face,
                    width: s,
                    height: h,
                    background: isHero ? heroFace(0.7) : ao(sideDark),
                    transform: `translate3d(${s / 2}px, ${-s / 2}px, 0px) rotateZ(90deg) rotateX(90deg)`
                  }
                }
              ),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...face,
                    width: s,
                    height: h,
                    background: isHero ? heroFace(0.88) : ao(sideFront),
                    transform: `translate3d(${-s / 2}px, ${s / 2}px, 0px) rotateX(90deg)`
                  }
                }
              ),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    ...face,
                    width: s,
                    height: s,
                    background: top,
                    boxShadow: `inset 0 0 0 ${Math.max(0.6, 0.8 * u)}px ${css(mix(shade(baseTop, theme === "dark" ? 1.25 : 0.97), bg, fog))}`,
                    transform: `translate3d(${-s / 2}px, ${-s / 2}px, ${h}px)`
                  }
                }
              )
            ]
          },
          `${c}-${r}`
        )
      );
    }
  }
  const groundW = (COLS + 8) * CELL * u;
  const groundH = (ROWS + 8) * CELL * u;
  const heroX = (heroC - (COLS - 1) / 2) * CELL * u;
  const heroY = (heroR - (ROWS - 1) / 2) * CELL * u;
  const heroBase = heightAt(heroC, heroR, data) * u;
  const roof = project(heroX, heroY, heroBase + (heroH - heroBase) * heroP);
  const labelP = interpolate(t, [T_LABEL, T_LABEL + 22], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const count = interpolate(t, [T_LABEL, T_LABEL + 40], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT
  });
  const shown = Math.round(value * count);
  const leadLen = 40 * u;
  const fogTop = interpolate(cam.pitch, [54, 72], [0.18, 0.42]);
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { background: css(pal.bg), overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `radial-gradient(ellipse 80% 60% at 50% 18%, ${pal.sky}, transparent 70%), radial-gradient(ellipse 110% 46% at ${50 + Math.sin(t / 60) * 3}% 0%, ${pal.dusk}, transparent 72%)`
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          perspective: persp,
          perspectiveOrigin: "50% 50%"
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: width / 2,
              top: height / 2,
              width: 0,
              height: 0,
              transformStyle: "preserve-3d",
              transform: `translateZ(${cam.dolly * u}px) rotateX(${cam.pitch}deg) rotateZ(${cam.yaw}deg) translate3d(${-cam.camX * u}px, ${-cam.camY * u}px, 0px)`
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: -groundW / 2,
                    top: -groundH / 2,
                    width: groundW,
                    height: groundH,
                    background: `repeating-linear-gradient(90deg, ${pal.line} 0 ${Math.max(1, u)}px, transparent ${Math.max(1, u)}px ${CELL * u}px), repeating-linear-gradient(0deg, ${pal.line} 0 ${Math.max(1, u)}px, transparent ${Math.max(1, u)}px ${CELL * u}px), radial-gradient(closest-side, ${pal.ground}, ${css(pal.bg)})`,
                    backgroundPosition: `${(CELL / 2 + 4) * u}px ${(CELL / 2 + 4) * u}px, ${(CELL / 2 + 4) * u}px ${(CELL / 2 + 4) * u}px, 0 0`,
                    transform: "translateZ(-1px)"
                  }
                }
              ),
              blocks
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ jsx(
      AbsoluteFill,
      {
        style: {
          background: `linear-gradient(180deg, ${css(pal.bg)} 0%, rgba(${pal.haze.join(",")},${fogTop}) 24%, rgba(${pal.haze.join(",")},0) 50%)`
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: roof.x,
          top: roof.y,
          width: 0,
          height: 0,
          opacity: labelP
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left: -3.5 * u,
                top: -3.5 * u,
                width: 7 * u,
                height: 7 * u,
                borderRadius: "50%",
                background: accent,
                boxShadow: `0 0 0 ${2 * u}px ${pal.ring}`
              }
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                right: 10 * u,
                top: -0.5 * u,
                width: leadLen,
                height: Math.max(1, u),
                background: pal.lead,
                transformOrigin: "100% 50%",
                transform: `scaleX(${labelP})`
              }
            }
          ),
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                position: "absolute",
                right: leadLen + 22 * u,
                top: -30 * u,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 6 * u,
                whiteSpace: "nowrap",
                transform: `translateX(${(1 - labelP) * 14 * u}px)`
              },
              children: [
                /* @__PURE__ */ jsxs(
                  "span",
                  {
                    style: {
                      fontFamily: sora,
                      fontWeight: 400,
                      fontSize: 60 * u,
                      letterSpacing: "-0.045em",
                      lineHeight: 1,
                      color: pal.fg,
                      fontVariantNumeric: "tabular-nums"
                    },
                    children: [
                      prefix,
                      shown,
                      suffix
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      fontFamily: sora,
                      fontWeight: 300,
                      fontSize: 18 * u,
                      letterSpacing: "0.01em",
                      color: pal.muted
                    },
                    children: caption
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
          background: theme === "dark" ? "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 60%, rgba(0,0,0,0.45) 100%)" : "radial-gradient(ellipse 85% 85% at 50% 50%, transparent 65%, rgba(110,100,85,0.1) 100%)"
        }
      }
    ),
    /* @__PURE__ */ jsx(Grain, { opacity: pal.grain })
  ] });
}
export {
  BlockCity
};
