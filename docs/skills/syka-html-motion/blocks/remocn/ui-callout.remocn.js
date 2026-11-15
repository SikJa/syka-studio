/*
 * UI Callout: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ui-callout
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:InstrumentSans
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("InstrumentSans", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/ui-callout/index.tsx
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
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: fontFamily2 } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var DEFAULT_CALLOUTS = [
  {
    x: 358,
    y: 113,
    title: "Status at a glance",
    body: "Every issue carries its state, from Backlog to Done.",
    side: "bottom"
  },
  {
    x: 1333,
    y: 153,
    title: "Owners and due dates",
    body: "A name and a date on every row, so nothing slips.",
    side: "bottom"
  },
  {
    x: 40,
    y: 342,
    title: "Ship in cycles",
    body: "Unfinished work rolls into the next cycle on its own.",
    side: "bottom"
  }
];
var REMOCN_R_PATH = "M 0.01 0.81 C 0.01 1.73, 0.36 2.79, 1.09 4.13 C 4.91 11.04, 13.45 17.16, 21.7 18.9 C 22.94 19.16, 23.18 19.16, 51.39 19.27 C 76.07 19.36, 80.02 19.4, 81.32 19.57 C 89.89 20.69, 96.2 24.68, 99.38 31.01 C 103.19 38.56, 102.53 50.1, 97.91 57.07 C 94.66 61.96, 89.68 64.99, 83.26 66 C 82.81 66.07, 70.18 66.83, 55.2 67.69 C 24.82 69.43, 27.03 69.23, 24.18 70.4 C 19.9 72.15, 14.84 75.7, 10.65 79.89 C 4.86 85.68, 1.3 91.91, 0.25 98.13 C 0.12 98.85, 0.08 103.13, 0.04 116.66 L 0 134.26 9.5 134.26 L 19 134.26 19.05 119.41 C 19.1 103.27, 19.08 103.82, 19.82 101.04 C 21.79 93.65, 27.86 88.75, 36.45 87.63 C 37.23 87.53, 39.41 87.5, 43.57 87.53 C 50.12 87.59, 50.75 87.65, 53.22 88.45 C 56.61 89.56, 59.67 91.86, 62.02 95.07 C 62.52 95.76, 69.35 103.85, 77.2 113.07 C 85.04 122.28, 91.63 130.04, 91.85 130.32 C 92.07 130.59, 92.5 131.34, 92.82 131.97 C 93.52 133.35, 94.11 133.93, 95.06 134.13 C 95.5 134.23, 98.97 134.26, 106.36 134.23 L 117.01 134.19 100.82 113.07 C 91.91 101.45, 84.52 91.78, 84.39 91.57 C 83.36 89.89, 83.66 87.53, 85.09 86 C 85.79 85.25, 86.36 84.94, 88.07 84.38 C 96.18 81.72, 104.15 76.62, 109.97 70.36 C 120.59 58.93, 124.06 44.32, 119.44 30.43 C 114.59 15.81, 101.93 4.02, 87.64 0.83 C 83.93 0.01, 88.09 0.08, 41.85 0.04 L 0.01 0 0.01 0.81 Z";
var INTRO = 14;
var MOVE = Easing.bezier(0.65, 0, 0.35, 1);
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var CAMERA = Easing.bezier(0.87, 0, 0.13, 1);
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var MORPH = { damping: 200 };
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function withAlpha(color, alpha) {
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.replace(/(.)/g, "$1$1") : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return color;
  const n = Number.parseInt(full, 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${alpha})`;
}
var DIRS = {
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};
function buildRoute(t, side, l1, turn, size, u) {
  const d = DIRS[side];
  const start = { x: t.x + d.x * 17 * u, y: t.y + d.y * 17 * u };
  const elbow = { x: start.x + d.x * l1, y: start.y + d.y * l1 };
  const vertical = side === "top" || side === "bottom";
  const l2 = (vertical ? 36 : 30) * u;
  const end = vertical ? { x: elbow.x + turn * l2, y: elbow.y } : { x: elbow.x, y: elbow.y + turn * l2 };
  if (vertical) {
    const x2 = turn === 1 ? end.x : end.x - size.w;
    return {
      start,
      elbow,
      end,
      card: { x: x2, y: end.y - size.h / 2, ...size },
      attach: turn === 1 ? "left" : "right"
    };
  }
  const x = d.x === 1 ? end.x - 26 * u : end.x - size.w + 26 * u;
  const y = turn === 1 ? end.y : end.y - size.h;
  return {
    start,
    elbow,
    end,
    card: { x, y, ...size },
    attach: turn === 1 ? "top" : "bottom"
  };
}
var overlaps = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
function routeAll(targets, callouts, sizes, W, H, u) {
  const placed = [];
  targets.forEach((t, i) => {
    const towardCenter = t.x < W / 2 ? 1 : -1;
    const sides = callouts[i].side ? [callouts[i].side] : t.y < H / 2 ? ["bottom", "top", "right", "left"] : ["top", "bottom", "right", "left"];
    const turns = [towardCenter, towardCenter === 1 ? -1 : 1];
    let best = null;
    search: for (const side of sides) {
      for (const turn of turns) {
        for (const l1 of [56, 96, 136, 176]) {
          const r = buildRoute(
            t,
            side,
            l1 * u,
            side === "left" || side === "right" ? 1 : turn,
            sizes[i],
            u
          );
          const c = r.card;
          const m = 16 * u;
          if (c.x < m || c.y < m || c.x + c.w > W - m || c.y + c.h > H - m)
            continue;
          if (placed.some((p) => overlaps(p.card, c, 12 * u))) continue;
          if (targets.some(
            (p) => overlaps(
              { x: p.x - 20 * u, y: p.y - 20 * u, w: 40 * u, h: 40 * u },
              c,
              0
            )
          ))
            continue;
          best = r;
          break search;
        }
      }
    }
    placed.push(
      best ?? buildRoute(t, sides[0], 56 * u, towardCenter, sizes[i], u)
    );
  });
  return placed;
}
function routeTall(targets, sizes, slotTop, stack, W, u) {
  let y = slotTop;
  return targets.map((t, i) => {
    const size = sizes[i];
    const turn = t.x < W / 2 ? 1 : -1;
    const start = { x: t.x, y: t.y + 17 * u };
    const cy = y + size.h / 2;
    if (stack) y += size.h + 14 * u;
    const elbow = { x: t.x, y: cy };
    const end = { x: t.x + turn * 30 * u, y: cy };
    const m = 40 * u;
    const x = turn === 1 ? Math.min(end.x, W - m - size.w) : Math.max(m, end.x - size.w);
    return {
      start,
      elbow,
      end,
      card: { x, y: cy - size.h / 2, ...size },
      attach: turn === 1 ? "left" : "right"
    };
  });
}
var disc = { position: "absolute", inset: 0, borderRadius: 999 };
function Ring({
  local,
  accent,
  dark,
  u,
  fps,
  rest = 0
}) {
  const pop = spring({ frame: local, fps, config: CHIP });
  const phase = ((local - 8) % 48 + 48) % 48 / 48;
  const size = 24 * u;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        left: -size / 2,
        top: -size / 2,
        width: size,
        height: size,
        opacity: 1 - 0.45 * rest,
        transform: `scale(${1 - 0.25 * rest})`
      },
      children: [
        local > 8 && rest < 1 && /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              ...disc,
              background: withAlpha(accent, 0.3),
              transform: `scale(${1 + ENTER(phase) * 1.1})`,
              opacity: (1 - phase) * (1 - rest)
            }
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              ...disc,
              background: withAlpha(accent, 0.16),
              boxShadow: `inset 0 0 0 ${1.5 * u}px ${withAlpha(accent, 0.55)}`,
              transform: `scale(${interpolate(pop, [0, 1], [0.4, 1])})`,
              opacity: clamp(pop * 2, 0, 1),
              ...center
            },
            children: /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  width: 10 * u,
                  height: 10 * u,
                  borderRadius: 999,
                  background: accent,
                  boxShadow: `0 0 0 ${2 * u}px ${dark ? "#161618" : "#FFFFFF"}`
                }
              }
            )
          }
        )
      ]
    }
  );
}
function wipeClip(attach, p, r) {
  const hidden = `calc(${(1 - p) * 100}% - ${p * 48}px)`;
  const out = "-48px";
  if (attach === "left")
    return `inset(${out} ${hidden} ${out} ${out} round ${r}px)`;
  if (attach === "right")
    return `inset(${out} ${out} ${out} ${hidden} round ${r}px)`;
  if (attach === "top")
    return `inset(${out} ${out} ${hidden} ${out} round ${r}px)`;
  return `inset(${hidden} ${out} ${out} ${out} round ${r}px)`;
}
function UiCallout({
  callouts = DEFAULT_CALLOUTS,
  variant = "tooltip",
  src,
  children,
  screenshotWidth = MOCK_W,
  screenshotHeight = MOCK_H,
  stagger = 30,
  theme = "light",
  accent = "#3B5BFD",
  ground,
  groundParams,
  speed = 1
}) {
  const frame = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const tall = H > W;
  const u = tall ? W / 660 : Math.min(W / 1280, H / 720);
  const dark = theme === "dark";
  const pill = variant === "pill";
  const sw = screenshotWidth;
  const sh = screenshotHeight;
  const resolvedGround = ground ?? (groundParams ? void 0 : dark ? "cobalt-rise" : "paper-crease");
  const cardW = 330 * u;
  const sizes = callouts.map((c) => {
    if (pill) return { w: (c.title.length * 9.2 + 56) * u, h: 44 * u };
    const lines = c.body ? Math.ceil(c.body.length / 34) : 0;
    return { w: cardW, h: (118 + lines * 23) * u };
  });
  const maxCard = Math.max(...sizes.map((z) => z.h));
  const stackH = pill ? sizes.reduce((a, z) => a + z.h + 14 * u, -14 * u) : maxCard;
  const s = (tall ? 0.92 : 0.74) * W / sw;
  const left = (W - sw * s) / 2;
  const winH = sh * s;
  const gapBelow = 56 * u;
  const top = tall ? (H - (winH + gapBelow + stackH)) / 2 : (H - winH) / 2;
  const radius = 12 / s;
  const enter = spring({ frame: frame + 2, fps, config: HEAVY });
  const targets = callouts.map((c) => ({
    x: left + c.x * s,
    y: top + c.y * s
  }));
  const routes = tall ? routeTall(targets, sizes, top + winH + gapBelow, pill, W, u) : routeAll(targets, callouts, sizes, W, H, u);
  const starts = callouts.map((c, i) => c.delay ?? INTRO + i * stagger);
  const foldAt = (i) => starts[i + 1] === void 0 ? 0 : spring({
    frame: frame - starts[i + 1] - 16,
    fps,
    config: MORPH
  });
  const drift = 1 + 0.03 * CAMERA(clamp(frame / (starts[starts.length - 1] + 70), 0, 1));
  const content = src ? /* @__PURE__ */ jsx(
    Img,
    {
      src,
      style: { width: sw, height: sh, objectFit: "cover", display: "block" }
    }
  ) : children ?? /* @__PURE__ */ jsx(IssuesMock, { theme, accent, width: sw, height: sh });
  const card = dark ? {
    bg: "#1C1D21",
    depth: `0 0 0 1px rgba(255,255,255,0.1), 0 ${18 * u}px ${44 * u}px -${10 * u}px rgba(0,0,0,0.7)`,
    title: "#F3F3F5",
    body: "rgba(243,243,245,0.62)",
    dotOff: "rgba(255,255,255,0.18)",
    btnBg: "#F3F3F5",
    btnInk: "#121316"
  } : {
    bg: "#FFFFFF",
    depth: `0 0 0 1px rgba(16,24,40,0.07), 0 ${2 * u}px ${4 * u}px rgba(16,24,40,0.05), 0 ${18 * u}px ${44 * u}px -${10 * u}px rgba(16,24,40,0.22)`,
    title: "#141518",
    body: "rgba(20,21,24,0.62)",
    dotOff: "rgba(20,21,24,0.16)",
    btnBg: "#141518",
    btnInk: "#FFFFFF"
  };
  const cardR = 14 * u;
  const pillEl = (c, attach) => /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        height: 44 * u,
        boxSizing: "border-box",
        ...row,
        gap: 10 * u,
        padding: `0 ${18 * u}px 0 ${15 * u}px`,
        borderRadius: 999,
        background: dark ? "#F4F4F6" : "#16171B",
        color: dark ? "#121316" : "#F7F7F8",
        fontSize: 18 * u,
        fontWeight: 400,
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
        width: "fit-content",
        marginLeft: attach === "right" ? "auto" : void 0,
        boxShadow: dark ? `0 ${10 * u}px ${28 * u}px -${6 * u}px rgba(0,0,0,0.55)` : `0 ${2 * u}px ${4 * u}px rgba(16,24,40,0.12), 0 ${10 * u}px ${24 * u}px -${6 * u}px rgba(16,24,40,0.28)`
      },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              width: 8 * u,
              height: 8 * u,
              borderRadius: 9,
              background: accent,
              flexShrink: 0
            }
          }
        ),
        c.title
      ]
    }
  );
  const cardEl = (c, i, textOp) => /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        background: card.bg,
        borderRadius: cardR,
        padding: `${18 * u}px ${18 * u}px ${16 * u}px`,
        boxShadow: card.depth
      },
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            opacity: textOp,
            transform: `translateY(${(1 - textOp) * 6 * u}px)`
          },
          children: [
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  fontSize: 21 * u,
                  lineHeight: 1.25,
                  fontWeight: 400,
                  color: card.title,
                  letterSpacing: "-0.02em"
                },
                children: c.title
              }
            ),
            c.body && /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  marginTop: 6 * u,
                  fontSize: 16.5 * u,
                  lineHeight: 1.42,
                  color: card.body,
                  textWrap: "pretty"
                },
                children: c.body
              }
            ),
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  marginTop: 16 * u,
                  ...row,
                  justifyContent: "space-between"
                },
                children: [
                  /* @__PURE__ */ jsx("div", { style: { ...row, gap: 6 * u }, children: callouts.map((d, j) => /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        width: j === i ? 18 * u : 6 * u,
                        height: 6 * u,
                        borderRadius: 6 * u,
                        background: j === i ? accent : card.dotOff
                      }
                    },
                    `${d.title}-dot`
                  )) }),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        height: 34 * u,
                        padding: `0 ${14 * u}px`,
                        borderRadius: cardR - 6 * u,
                        background: card.btnBg,
                        color: card.btnInk,
                        fontSize: 16 * u,
                        fontWeight: 400,
                        ...row
                      },
                      children: i === callouts.length - 1 ? "Got it" : "Next"
                    }
                  )
                ]
              }
            )
          ]
        }
      )
    }
  );
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        fontFamily: fontFamily2,
        overflow: "hidden",
        WebkitFontSmoothing: "antialiased",
        background: dark ? "#02040A" : "#EEECE8"
      },
      children: [
        /* @__PURE__ */ jsx(
          GshGround,
          {
            preset: resolvedGround,
            params: groundParams,
            timeOffset: dark ? 3 : 6,
            timeScale: 0.4
          }
        ),
        /* @__PURE__ */ jsxs(AbsoluteFill, { style: { transform: `scale(${drift})` }, children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                left,
                top,
                width: sw,
                height: sh,
                transformOrigin: "0 0",
                transform: `translateY(${(1 - enter) * 40 * u}px) scale(${s})`,
                opacity: clamp(enter * 2, 0, 1),
                borderRadius: radius,
                overflow: "hidden",
                boxShadow: dark ? `0 0 0 ${1 / s}px rgba(255,255,255,0.1), 0 ${30 / s}px ${70 / s}px -${14 / s}px rgba(0,0,0,0.7)` : `0 0 0 ${1 / s}px rgba(16,24,40,0.08), 0 ${2 / s}px ${4 / s}px rgba(16,24,40,0.05), 0 ${30 / s}px ${70 / s}px -${14 / s}px rgba(16,24,40,0.24)`
              },
              children: content
            }
          ),
          /* @__PURE__ */ jsx(
            "svg",
            {
              width: W,
              height: H,
              style: { position: "absolute", inset: 0, overflow: "visible" },
              "aria-hidden": true,
              children: routes.map((r, i) => {
                const p = MOVE(clamp((frame - starts[i] - 6) / 11, 0, 1)) * (pill ? 1 : 1 - foldAt(i));
                if (p <= 0) return null;
                const k = 10 * u;
                const a = {
                  x: r.elbow.x - Math.sign(r.elbow.x - r.start.x) * k,
                  y: r.elbow.y - Math.sign(r.elbow.y - r.start.y) * k
                };
                const b = {
                  x: r.elbow.x + Math.sign(r.end.x - r.elbow.x) * k,
                  y: r.elbow.y + Math.sign(r.end.y - r.elbow.y) * k
                };
                return /* @__PURE__ */ jsx(
                  "path",
                  {
                    d: `M ${r.start.x} ${r.start.y} L ${a.x} ${a.y} Q ${r.elbow.x} ${r.elbow.y} ${b.x} ${b.y} L ${r.end.x} ${r.end.y}`,
                    pathLength: 1,
                    strokeDasharray: "1 1",
                    strokeDashoffset: 1 - p,
                    stroke: accent,
                    strokeWidth: 1.75 * u,
                    strokeLinecap: "round",
                    fill: "none"
                  },
                  `line-${callouts[i].title}`
                );
              })
            }
          ),
          routes.map((r, i) => {
            const c = callouts[i];
            const local = frame - starts[i];
            if (local < 0) return null;
            const wipe = spring({ frame: local - 15, fps, config: CARD });
            const textIn = interpolate(local, [19, 31], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ENTER
            });
            const fold = pill ? 0 : foldAt(i);
            const side = r.attach === "left" || r.attach === "right";
            const origin = {
              left: "0% 50%",
              right: "100% 50%",
              top: "50% 0%",
              bottom: "50% 100%"
            }[r.attach];
            const slide = (1 - textIn) * 6 * u * (r.attach === "right" ? -1 : 1);
            return /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: targets[i].x,
                    top: targets[i].y
                  },
                  children: /* @__PURE__ */ jsx(
                    Ring,
                    {
                      local,
                      accent,
                      dark,
                      u,
                      fps,
                      rest: fold
                    }
                  )
                }
              ),
              wipe > 1e-3 && fold < 0.999 && /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: r.card.x,
                    top: side ? r.end.y : r.card.y,
                    width: r.card.w,
                    transform: side ? "translateY(-50%)" : void 0,
                    clipPath: wipeClip(
                      r.attach,
                      Math.min(1, wipe),
                      pill ? 22 * u : cardR
                    )
                  },
                  children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        opacity: (pill ? textIn : 1) * (1 - clamp(fold * 3, 0, 1)),
                        transformOrigin: origin,
                        transform: `translateX(${slide}px) scale(${1 - 0.08 * fold})`
                      },
                      children: pill ? pillEl(c, r.attach) : cardEl(c, i, textIn)
                    }
                  )
                }
              )
            ] }, `${c.title}-${c.x}-${c.y}`);
          })
        ] })
      ]
    }
  );
}
var MOCK_W = 1440;
var MOCK_H = 900;
var SB = 232;
var PAL_KEYS = [
  "app",
  "panel",
  "border",
  "hair",
  "group",
  "text",
  "sub",
  "faint",
  "active",
  "chip"
];
var pal = (hexes) => Object.fromEntries(hexes.split(" ").map((h, i) => [PAL_KEYS[i], h]));
var MOCK_COLORS = {
  light: pal(
    "#F4F4F5 #FFFFFF #E5E5E8 #F1F1F3 #F7F7F8 #1B1C1F #62656D #A1A4AB #E7E7EA #E3E3E6"
  ),
  dark: pal(
    "#0E0E10 #161618 #252528 #1E1E21 #1C1C1F #E6E6E8 #8D9098 #5F626A #222226 #2C2C30"
  )
};
var row = { display: "flex", alignItems: "center" };
var center = { ...row, justifyContent: "center" };
var GLYPHS = {
  inbox: "M2.5 9.5h3l1 1.5h3l1-1.5h3M4 3.5h8l1.5 6V13h-11V9.5z",
  user: "M8 8.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5zM3 13.5c.9-2.2 2.8-3.2 5-3.2s4.1 1 5 3.2",
  cube: "M8 1.8l5.5 3v6.4L8 14.2l-5.5-3V4.8zM2.5 4.8L8 7.8l5.5-3M8 7.8v6.4",
  layers: "M8 2l6 3-6 3-6-3zM2 8.2l6 3 6-3M2 11.2l6 3 6-3",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  issues: "M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM5.6 8l1.7 1.7 3.1-3.3",
  cycle: "M13 8a5 5 0 1 1-1.6-3.7M13.2 2.6v2.6h-2.6",
  download: "M8 2.5v7.5M5 7l3 3 3-3M3 12.5h10",
  invite: "M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM1.5 13.5c.6-2 2.3-3 4.5-3s3.9 1 4.5 3M12.5 5v4M10.5 7h4",
  link: "M6.8 9.2l2.4-2.4M7.2 4.6l1-1a2.6 2.6 0 0 1 3.7 3.7l-1 1M8.8 11.4l-1 1a2.6 2.6 0 0 1-3.7-3.7l1-1",
  search: "M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM10.4 10.4L14 14",
  compose: "M7.5 2.5H3.5v10h10v-4M12.2 2.3l1.5 1.5-5.6 5.6-2 .5.5-2z",
  filter: "M2.5 4.5h11M4.5 8h7M6.5 11.5h3",
  display: "M2.5 5h6M11.5 5h2M2.5 11h2M7.5 11h6M10 3.5v3M6 9.5v3",
  chevron: "M5 6.5l3 3 3-3",
  plus: "M8 3.5v9M3.5 8h9",
  sun: "M8 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 1.5V3M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1",
  moon: "M13.2 9.6A5.5 5.5 0 0 1 6.4 2.8a5.5 5.5 0 1 0 6.8 6.8z"
};
function Glyph({
  name,
  size = 16,
  color
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      style: { flexShrink: 0 },
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d: GLYPHS[name],
          stroke: color,
          strokeWidth: 1.4,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    }
  );
}
function StatusIcon({
  status,
  accent,
  c
}) {
  const col = {
    progress: "#E8B100",
    todo: c.faint,
    backlog: c.faint,
    done: accent
  }[status];
  const done = status === "done";
  return /* @__PURE__ */ jsxs("svg", { width: 14, height: 14, viewBox: "0 0 14 14", style: { flexShrink: 0 }, children: [
    /* @__PURE__ */ jsx(
      "circle",
      {
        cx: 7,
        cy: 7,
        r: done ? 6.5 : 5.8,
        fill: done ? col : "none",
        stroke: done ? "none" : col,
        strokeWidth: 1.5,
        strokeDasharray: status === "backlog" ? "1.4 1.6" : void 0
      }
    ),
    done && /* @__PURE__ */ jsx(
      "path",
      {
        d: "M4.3 7.2l1.8 1.8 3.6-3.8",
        stroke: "#fff",
        strokeWidth: 1.5,
        fill: "none"
      }
    ),
    status === "progress" && /* @__PURE__ */ jsx("path", { d: "M7 3.6A3.4 3.4 0 0 1 7 10.4Z", fill: col })
  ] });
}
function PriorityIcon({ p, c }) {
  return /* @__PURE__ */ jsxs("svg", { width: 14, height: 14, viewBox: "0 0 14 14", style: { flexShrink: 0 }, children: [
    p === 4 && /* @__PURE__ */ jsx("rect", { x: 0.5, y: 0.5, width: 13, height: 13, rx: 3, fill: "#F2683C" }),
    p === 4 && /* @__PURE__ */ jsx(
      "path",
      {
        d: "M7 3.5v4.2M7 10.2v.1",
        stroke: "#fff",
        strokeWidth: 1.8,
        strokeLinecap: "round"
      }
    ),
    p === 0 && [2.5, 7, 11.5].map((x) => /* @__PURE__ */ jsx("circle", { cx: x, cy: 7, r: 1.1, fill: c.faint }, x)),
    p > 0 && p < 4 && [0, 1, 2].map((i) => /* @__PURE__ */ jsx(
      "rect",
      {
        x: 1.5 + i * 4,
        y: 9 - i * 3,
        width: 3,
        height: 4 + i * 3,
        rx: 0.8,
        fill: i < p ? c.sub : c.chip
      },
      i
    ))
  ] });
}
var TINTS = [
  "#E0795B",
  "#5B8DEF",
  "#9B6BDF",
  "#3FA47A",
  "#D9A23B",
  "#D9608F"
];
function Avatar({ name, size = 20 }) {
  const tint = name ? TINTS[(name.charCodeAt(0) + name.length) % TINTS.length] : "";
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        ...center,
        width: size,
        height: size,
        flexShrink: 0,
        boxSizing: "border-box",
        borderRadius: size,
        border: name ? void 0 : "1.3px dashed #9A9DA4",
        background: name ? `linear-gradient(140deg, ${tint}, ${tint}B0)` : void 0,
        color: "#fff",
        fontSize: size * 0.42,
        fontWeight: 400
      },
      children: name?.split(" ").map((w) => w[0])
    }
  );
}
var LABEL_COLORS = Object.fromEntries(
  "Feature:#8B5CF6 Bug:#EF4444 Motion:#0EA5E9 Docs:#3B82F6 Infra:#F97316 Captions:#EC4899 Marketing:#22C55E Research:#A1A1AA".split(" ").map((kv) => kv.split(":"))
);
var ISSUE_DATA = `
#progress|In Progress|4
REM-142|4|Spring presets for page transitions|Feature,Motion|v1.4 Launch|Maya Chen|Oct 28
REM-139|3|Fix flicker in zoom-blur at 60fps|Bug|Transitions|Leo Park|Oct 26
REM-137|2|Docs: theme-flip props and examples|Docs|v1.4 Launch|Priya Raman|Oct 30
REM-131|1|Render queue retries for long templates|Infra||Jonah Reyes|Nov 2
#todo|Todo|5
REM-148|3|Caption timing editor in Studio|Feature,Captions|Captions|Maya Chen|Nov 4
REM-146|1|Add Lumen and Fernway to the logo wall|Marketing||Ava Kim|Nov 5
REM-145|2|Export presets for 9:16 and 1:1|Feature|v1.4 Launch|Leo Park|Nov 6
REM-144|2|Audit spring damping across primitives|Motion||Priya Raman|Nov 8
#backlog|Backlog|3
REM-151|0|Lottie import for the icon set|Research|||
REM-150|1|Keyboard shortcuts cheat sheet|Docs||Ava Kim|
REM-149|0|Audio-reactive backgrounds|Research,Motion|||
#done|Done|17
REM-128|3|Ship captions tab with 31 styles|Feature,Captions|Captions|Maya Chen|Oct 21
REM-127|2|Build registry artifacts in CI|Infra||Jonah Reyes|Oct 20
REM-125|1|Sponsors page with tiers|Marketing||Ava Kim|Oct 18
REM-121|2|Zoom blur transition|Motion|Transitions|Leo Park|Oct 15
REM-119|3|Agent-readable docs for every component|Docs||Priya Raman|Oct 12
REM-117|2|Remotion Studio integration|Feature||Leo Park|Oct 9`;
var MOCK_GROUPS = ISSUE_DATA.trim().split("#").filter(Boolean).map((block) => {
  const [head, ...lines] = block.trim().split("\n");
  const [status, name, count] = head.split("|");
  const issues = lines.map((l) => {
    const [id, p, title, labels, project, who, date] = l.split("|");
    return {
      id,
      p: Number(p),
      title,
      labels: labels ? labels.split(",") : [],
      project,
      who,
      date
    };
  });
  return { status, name, count, issues };
});
var NAV = "inbox:Inbox:3|user:My issues|-Workspace|cube:Projects|layers:Views|more:More|-Your teams|=Engineering|>*issues:Issues|>cycle:Cycles|>cube:Projects|>layers:Views|-Try|download:Import issues|invite:Invite people|link:Connect GitHub";
function NavItem({ spec, c }) {
  if (spec.startsWith("-"))
    return /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          ...row,
          height: 24,
          marginTop: 16,
          padding: "0 16px",
          gap: 4,
          color: c.faint,
          fontSize: 12
        },
        children: [
          spec.slice(1),
          /* @__PURE__ */ jsx(Glyph, { name: "chevron", size: 12, color: c.faint })
        ]
      }
    );
  const team = spec.startsWith("=");
  const nested = spec.startsWith(">");
  const active = spec.includes("*");
  const [icon, label, badge] = spec.replace(/^[=>]?\*?/, "").split(":");
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        ...row,
        height: 28,
        margin: "0 8px",
        padding: `0 8px 0 ${nested ? 24 : 8}px`,
        gap: 9,
        borderRadius: 6,
        background: active ? c.active : "transparent",
        color: active || team ? c.text : c.sub,
        fontSize: 13,
        fontWeight: 400
      },
      children: [
        team ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              ...center,
              width: 15,
              height: 15,
              borderRadius: 4,
              background: "#1FA463",
              color: "#fff",
              fontSize: 9
            },
            children: "E"
          }
        ) : /* @__PURE__ */ jsx(Glyph, { name: icon, size: 15, color: active ? c.text : c.sub }),
        /* @__PURE__ */ jsx("span", { style: { flex: team ? void 0 : 1 }, children: team ? icon : label }),
        team && /* @__PURE__ */ jsx(Glyph, { name: "chevron", size: 12, color: c.faint }),
        badge && /* @__PURE__ */ jsx("span", { style: { fontSize: 11.5, color: c.faint }, children: badge })
      ]
    }
  );
}
function IssueRow({
  issue,
  status,
  accent,
  c
}) {
  const chip = {
    ...row,
    height: 22,
    padding: "0 9px",
    gap: 6,
    borderRadius: 11,
    border: `1px solid ${c.chip}`,
    fontSize: 12
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        ...row,
        height: 40,
        boxSizing: "border-box",
        padding: "0 20px",
        borderBottom: `1px solid ${c.hair}`
      },
      children: [
        /* @__PURE__ */ jsx(PriorityIcon, { p: issue.p, c }),
        /* @__PURE__ */ jsx("span", { style: { width: 70, marginLeft: 14, color: c.sub, fontSize: 13 }, children: issue.id }),
        /* @__PURE__ */ jsx(StatusIcon, { status, accent, c }),
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              marginLeft: 10,
              flex: 1,
              fontSize: 13,
              fontWeight: 400,
              whiteSpace: "nowrap"
            },
            children: issue.title
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { ...row, gap: 6, color: c.sub }, children: [
          issue.labels.map((l) => /* @__PURE__ */ jsxs("span", { style: chip, children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  background: LABEL_COLORS[l]
                }
              }
            ),
            l
          ] }, l)),
          issue.project && /* @__PURE__ */ jsxs("span", { style: chip, children: [
            /* @__PURE__ */ jsx(Glyph, { name: "cube", size: 12, color: c.sub }),
            issue.project
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { style: { width: 20, marginLeft: 12 }, children: /* @__PURE__ */ jsx(Avatar, { name: issue.who || void 0 }) }),
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              width: 56,
              marginLeft: 12,
              textAlign: "right",
              color: c.sub,
              fontSize: 12.5
            },
            children: issue.date
          }
        )
      ]
    }
  );
}
function IssuesMock({
  theme = "light",
  accent = "#3B5BFD",
  width = MOCK_W,
  height = MOCK_H,
  headerExtra
}) {
  const c = MOCK_COLORS[theme];
  const box = (size) => ({
    ...center,
    width: size,
    height: size,
    borderRadius: 7,
    border: `1px solid ${c.border}`
  });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        width,
        height,
        background: c.app,
        display: "flex",
        fontFamily: fontFamily2,
        color: c.text,
        position: "relative",
        overflow: "hidden"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              width: SB,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column"
            },
            children: [
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    ...row,
                    height: 44,
                    marginTop: 4,
                    marginBottom: 4,
                    padding: "0 12px 0 16px",
                    gap: 8
                  },
                  children: [
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          ...center,
                          width: 20,
                          height: 20,
                          borderRadius: 5,
                          background: accent
                        },
                        children: /* @__PURE__ */ jsx("svg", { viewBox: "0 0 124.06 134.26", height: 10, "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { fill: "#FFFFFF", d: REMOCN_R_PATH }) })
                      }
                    ),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 13.5, fontWeight: 400 }, children: "remocn" }),
                    /* @__PURE__ */ jsx(Glyph, { name: "chevron", size: 12, color: c.sub }),
                    /* @__PURE__ */ jsx("div", { style: { flex: 1 } }),
                    /* @__PURE__ */ jsx(Glyph, { name: "search", size: 15, color: c.sub }),
                    /* @__PURE__ */ jsx("div", { style: { ...box(28), background: c.panel }, children: /* @__PURE__ */ jsx(Glyph, { name: "compose", size: 15, color: c.text }) })
                  ]
                }
              ),
              NAV.split("|").map((spec) => /* @__PURE__ */ jsx(NavItem, { spec, c }, spec)),
              /* @__PURE__ */ jsx("div", { style: { flex: 1 } }),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    margin: 10,
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: `1px solid ${c.border}`,
                    background: c.panel
                  },
                  children: [
                    /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, color: c.sub }, children: "What’s new" }),
                    /* @__PURE__ */ jsx("div", { style: { fontSize: 12.5, fontWeight: 400, marginTop: 3 }, children: "Captions in Studio" })
                  ]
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
              inset: `8px 8px 8px ${SB}px`,
              background: c.panel,
              border: `1px solid ${c.border}`,
              borderRadius: 10,
              overflow: "hidden"
            },
            children: [
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    ...row,
                    height: 48,
                    boxSizing: "border-box",
                    padding: "0 12px 0 14px",
                    gap: 4,
                    borderBottom: `1px solid ${c.hair}`
                  },
                  children: [
                    ["All issues", "Active", "Backlog"].map((t, i) => /* @__PURE__ */ jsx(
                      "span",
                      {
                        style: {
                          ...row,
                          height: 26,
                          padding: "0 10px",
                          borderRadius: 6,
                          fontSize: 12.5,
                          fontWeight: 400,
                          color: i === 0 ? c.text : c.sub,
                          background: i === 0 ? c.active : "transparent"
                        },
                        children: t
                      },
                      t
                    )),
                    /* @__PURE__ */ jsx("div", { style: { flex: 1 } }),
                    headerExtra,
                    ["filter", "display"].map((g) => /* @__PURE__ */ jsx("div", { style: { ...box(28), marginLeft: 4, borderRadius: 6 }, children: /* @__PURE__ */ jsx(Glyph, { name: g, size: 15, color: c.sub }) }, g))
                  ]
                }
              ),
              MOCK_GROUPS.map((g) => /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: {
                      ...row,
                      height: 36,
                      boxSizing: "border-box",
                      padding: "0 20px",
                      gap: 10,
                      background: c.group,
                      fontSize: 13
                    },
                    children: [
                      /* @__PURE__ */ jsx(Glyph, { name: "chevron", size: 12, color: c.faint }),
                      /* @__PURE__ */ jsx(StatusIcon, { status: g.status, accent, c }),
                      /* @__PURE__ */ jsx("span", { children: g.name }),
                      /* @__PURE__ */ jsx("span", { style: { color: c.faint, flex: 1 }, children: g.count }),
                      /* @__PURE__ */ jsx(Glyph, { name: "plus", size: 15, color: c.faint })
                    ]
                  }
                ),
                g.issues.map((issue) => /* @__PURE__ */ jsx(
                  IssueRow,
                  {
                    issue,
                    status: g.status,
                    accent,
                    c
                  },
                  issue.id
                ))
              ] }, g.name))
            ]
          }
        )
      ]
    }
  );
}
export {
  UiCallout
};
