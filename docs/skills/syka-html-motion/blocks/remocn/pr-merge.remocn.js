/*
 * PR Merge: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pr-merge
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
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

// ../references/remocn/registry/remocn/pr-merge/index.tsx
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
var { fontFamily: fontFamily3 } = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var { fontFamily: monoFamily } = loadFont2("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var DEFAULT_CHECKS = [
  { name: "lint", workflow: "ci", seconds: 18 },
  { name: "typecheck", workflow: "ci", seconds: 41 },
  { name: "build", workflow: "ci", seconds: 72 },
  { name: "e2e", workflow: "playwright", seconds: 128 }
];
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var MOVE = Easing.bezier(0.65, 0, 0.35, 1);
var EXIT = Easing.bezier(0.55, 0, 1, 0.45);
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var MORPH = { damping: 200 };
var CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
var lerp = (a, b, t) => a + (b - a) * t;
var fmt = (n) => Math.round(n).toLocaleString("en-US");
var ramp = (f, from, len, easing = ENTER) => interpolate(f, [from, from + len], [0, 1], { ...CL, easing });
var flex = (gap, x) => ({
  display: "flex",
  alignItems: "center",
  gap,
  ...x
});
function rgb(color) {
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.replace(/(.)/g, "$1$1") : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const n = Number.parseInt(full, 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
function withAlpha(color, alpha) {
  const c = rgb(color);
  return c ? `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})` : color;
}
var circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
var ICONS = {
  pr: `${circ(6, 6, 2.4)}${circ(6, 18, 2.4)}${circ(18, 18, 2.4)}M6 8.4v7.2M18 15.6V9a2 2 0 00-2-2h-4M14 4.6L11.6 7 14 9.4`,
  merge: `${circ(6, 6, 2.4)}${circ(6, 18, 2.4)}${circ(18, 12, 2.4)}M6 8.4v7.2M6 8.4c0 2 1.6 3.6 3.6 3.6h6`,
  check: "M5.5 12.5l4 4L18.5 7.5",
  arrow: "M5 12h14M13 6l6 6-6 6",
  branch: `${circ(6, 6, 2.4)}${circ(6, 18, 2.4)}${circ(18, 7, 2.4)}M6 8.4v7.2M18 9.4c0 4-6 3-11 6.4`,
  trash: "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"
};
function Icon({
  name,
  size = 18,
  color,
  sw = 1.5
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: sw,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      style: { flexShrink: 0, display: "block" },
      "aria-hidden": "true",
      children: /* @__PURE__ */ jsx("path", { d: ICONS[name] })
    }
  );
}
var PAL = {
  dark: {
    dark: true,
    card: "rgba(12,14,19,0.9)",
    text: "#ECEFF4",
    muted: "rgba(236,239,244,0.62)",
    faint: "rgba(236,239,244,0.32)",
    rule: "rgba(255,255,255,0.07)",
    green: "#45C08A",
    solid: "#ECEFF4",
    onSolid: "#0C0E13",
    ghost: "rgba(255,255,255,0.06)",
    ring: "rgba(255,255,255,0.1)",
    depth: "inset 0 1px 0 rgba(255,255,255,0.06), 0 0 0 1px rgba(255,255,255,0.09), 0 40px 90px -30px rgba(0,0,0,0.8)",
    scrim: "radial-gradient(80% 90% at 50% 40%, rgba(2,4,10,0.55), rgba(2,4,10,0.15))"
  },
  light: {
    dark: false,
    card: "#FFFFFF",
    text: "#15171C",
    muted: "rgba(21,23,28,0.6)",
    faint: "rgba(21,23,28,0.3)",
    rule: "rgba(0,0,0,0.07)",
    green: "#1F8A5B",
    solid: "#15171C",
    onSolid: "#FFFFFF",
    ghost: "rgba(0,0,0,0.04)",
    ring: "rgba(0,0,0,0.1)",
    depth: "0 0 0 1px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.06), 0 30px 60px -24px rgba(20,26,60,0.28)",
    scrim: "radial-gradient(80% 90% at 50% 40%, rgba(240,242,248,0.5), rgba(240,242,248,0.1))"
  }
};
function Spinner({
  color,
  track,
  frame,
  size = 20
}) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      style: { transform: `rotate(${frame * 14}deg)`, flexShrink: 0 },
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: 12,
            cy: 12,
            r: 8.5,
            fill: "none",
            stroke: track,
            strokeWidth: 1.75
          }
        ),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: "M12 3.5a8.5 8.5 0 018.5 8.5",
            fill: "none",
            stroke: color,
            strokeWidth: 1.75,
            strokeLinecap: "round"
          }
        )
      ]
    }
  );
}
function Cursor({ x, y, press }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: 24,
      height: 28,
      viewBox: "0 0 20 24",
      style: {
        position: "absolute",
        left: x - 2.4,
        top: y - 2.4,
        transformOrigin: "2px 2px",
        transform: `scale(${1 - 0.12 * press})`,
        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
        overflow: "visible"
      },
      "aria-hidden": "true",
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d: "M2 2 L2 19.5 L6.6 15.4 L9.8 22.4 L12.9 21 L9.8 14.2 L16 14.2 Z",
          fill: "#FFFFFF",
          stroke: "#16171A",
          strokeWidth: 1.1,
          strokeLinejoin: "round"
        }
      )
    }
  );
}
function pathAt(keys, f) {
  if (f <= keys[0].t) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (f <= b.t) {
      const p = ENTER(clamp((f - a.t) / Math.max(1, b.t - a.t)));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const arc = Math.sin(p * Math.PI) * Math.min(44, d * 0.16);
      return {
        x: lerp(a.x, b.x, p) + -dy / d * arc,
        y: lerp(a.y, b.y, p) + dx / d * arc
      };
    }
  }
  return keys[keys.length - 1];
}
function Monogram({ name, c }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: flex(0, {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: "center",
        flexShrink: 0,
        background: c.ghost,
        boxShadow: `inset 0 0 0 1px ${c.ring}`,
        fontSize: 16,
        color: c.muted
      }),
      children: name.slice(0, 1).toUpperCase()
    }
  );
}
function StatusGlyph({
  state,
  pop,
  frame,
  c
}) {
  if (state === "running")
    return /* @__PURE__ */ jsx(Spinner, { color: c.text, track: c.rule, frame });
  if (state === "queued")
    return /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          width: 20,
          height: 20,
          borderRadius: 10,
          boxShadow: `inset 0 0 0 1.5px ${c.faint}`,
          flexShrink: 0
        }
      }
    );
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: flex(0, {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: "center",
        background: c.green,
        flexShrink: 0,
        transform: `scale(${0.6 + 0.4 * pop})`
      }),
      children: /* @__PURE__ */ jsx(Icon, { name: "check", size: 14, color: c.onSolid, sw: 2 })
    }
  );
}
function PrMerge({
  repo = "remocn/remocn",
  title = "Add launch pack",
  number = 312,
  author = "maya-chen",
  reviewer = "leo-park",
  branch = "feat/launch-pack",
  base = "main",
  commits = 14,
  checks = DEFAULT_CHECKS,
  additions = 1248,
  deletions = 96,
  mergeSha = "3f2a9c1",
  accent = "#3B5BFD",
  speed = 1,
  theme = "light",
  ground,
  groundParams
}) {
  const frame = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const tall = height > width * 1.2;
  const u = tall ? width / 640 : Math.min(width / 1280, height / 720);
  const dw = width / u;
  const dh = height / u;
  const c = theme === "dark" ? PAL.dark : PAL.light;
  const sp = (f, config) => spring({ frame: f, fps, config });
  const list = checks.map((k) => typeof k === "string" ? { name: k } : k);
  const n = list.length;
  const starts = list.map((_, i) => 10 + i * 3);
  const dones = list.map((_, i) => 46 + i * 12);
  const allDone = (dones[n - 1] ?? 46) + 6;
  const T = {
    mergeClick: allDone + 22,
    confirmClick: allDone + 46,
    merged: allDone + 56
  };
  const passed = dones.filter((d) => frame >= d).length;
  const ok = frame >= allDone;
  const enable = sp(frame - allDone, CHIP);
  const confirmP = sp(frame - T.mergeClick - 1, CARD);
  const merging = frame >= T.confirmClick + 1 && frame < T.merged;
  const isMerged = frame >= T.merged;
  const collapse = spring({
    frame: frame - T.merged,
    fps,
    config: MORPH,
    durationInFrames: 22
  });
  const mergedIn = sp(frame - T.merged - 6, CARD);
  const statusP = sp(frame - T.merged - 2, CHIP);
  const ROW = 54;
  const HEAD = 72;
  const SUM = 58;
  const FOOT = 92;
  const rowsH = n * ROW + 8;
  const cardW = tall ? 576 : 588;
  const cardH = HEAD + SUM + rowsH * (1 - collapse) + FOOT;
  const leftW = tall ? 576 : 440;
  const leftH = 300;
  const cardX = tall ? (dw - cardW) / 2 : dw - 96 - cardW;
  const cardY = tall ? (dh - leftH - 40 - cardH) / 2 + leftH + 40 : (dh - cardH) / 2;
  const leftX = tall ? cardX : 96;
  const leftY = tall ? cardY - leftH - 40 : (dh - leftH) / 2;
  const enterCard = sp(frame - 4, HEAVY);
  const L = (k) => ramp(frame, k * 3, 16);
  const footY = cardY + HEAD + SUM + rowsH;
  const mergeBtn = { x: cardX + cardW - 24 - 62, y: footY + FOOT / 2 };
  const confirmBtn = { x: cardX + cardW - 24 - 82, y: footY + FOOT / 2 };
  const deleteBtn = { x: cardX + cardW - 24 - 70, y: footY + FOOT / 2 };
  const keys = [
    { t: allDone - 14, x: dw * 0.92, y: dh * 0.98 },
    { t: T.mergeClick - 4, ...mergeBtn },
    { t: T.mergeClick + 8, ...mergeBtn },
    { t: T.confirmClick - 4, ...confirmBtn },
    { t: T.merged + 8, ...confirmBtn },
    { t: T.merged + 34, x: deleteBtn.x + 40, y: deleteBtn.y + 70 }
  ];
  const cur = pathAt(keys, frame);
  const curOpacity = ramp(frame, allDone - 14, 8);
  const pressAt = (k) => {
    if (frame < k - 4) return 0;
    if (frame < k) return ramp(frame, k - 4, 4, MOVE);
    return clamp(1 - sp(frame - k, CHIP), -0.3, 1);
  };
  const press = Math.max(pressAt(T.mergeClick), pressAt(T.confirmClick));
  const push = interpolate(frame, [0, 210], [1, 1.03], CL);
  const footA = 1 - ramp(frame, T.mergeClick + 1, 7, EXIT);
  const footB = confirmP * (1 - ramp(frame, T.merged, 7, EXIT));
  const btn = (solid) => flex(8, {
    height: 44,
    padding: "0 18px",
    borderRadius: 12,
    fontSize: 17,
    background: solid ? c.solid : c.ghost,
    color: solid ? c.onSolid : c.text,
    boxShadow: solid ? void 0 : `inset 0 0 0 1px ${c.ring}`,
    whiteSpace: "nowrap"
  });
  const summary = isMerged ? `${n} checks passed` : ok ? `All ${n} checks passed` : `${passed} of ${n} checks passed`;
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
            preset: ground ?? (c.dark ? "earthshine" : "glasswork"),
            params: groundParams,
            timeOffset: c.dark ? 2 : 4,
            timeScale: 0.35
          }
        ),
        /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: c.scrim } }),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: 0,
              top: 0,
              width: dw,
              height: dh,
              transform: `scale(${u})`,
              transformOrigin: "0 0",
              color: c.text
            },
            children: /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  position: "absolute",
                  inset: 0,
                  transform: `scale(${push})`,
                  transformOrigin: "50% 50%"
                },
                children: [
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: leftX,
                        top: leftY,
                        width: leftW
                      },
                      children: [
                        /* @__PURE__ */ jsxs(
                          "div",
                          {
                            style: flex(10, {
                              fontFamily: monoFamily,
                              fontSize: 17,
                              color: c.muted,
                              opacity: L(0),
                              transform: `translateY(${(1 - L(0)) * 14}px)`
                            }),
                            children: [
                              /* @__PURE__ */ jsx("span", { children: repo }),
                              /* @__PURE__ */ jsxs("span", { style: { color: c.faint }, children: [
                                "#",
                                number
                              ] })
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              marginTop: 18,
                              fontSize: tall ? 64 : 58,
                              fontWeight: 300,
                              lineHeight: 1.04,
                              letterSpacing: "-0.035em",
                              opacity: L(1),
                              transform: `translateY(${(1 - L(1)) * 22}px)`
                            },
                            children: title
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              position: "relative",
                              marginTop: 22,
                              height: 28,
                              opacity: L(2),
                              transform: `translateY(${(1 - L(2)) * 14}px)`
                            },
                            children: [false, true].map((m) => {
                              const on = m ? statusP : 1 - ramp(frame, T.merged, 6, EXIT);
                              if (on <= 1e-3) return null;
                              return /* @__PURE__ */ jsxs(
                                "div",
                                {
                                  style: flex(10, {
                                    position: "absolute",
                                    left: 0,
                                    top: 0,
                                    fontSize: 19,
                                    whiteSpace: "nowrap",
                                    opacity: clamp(on),
                                    transform: `translateY(${(1 - on) * (m ? 12 : -8)}px)`
                                  }),
                                  children: [
                                    /* @__PURE__ */ jsx(
                                      "span",
                                      {
                                        style: {
                                          width: 9,
                                          height: 9,
                                          borderRadius: 5,
                                          background: m ? accent : c.green,
                                          boxShadow: `0 0 0 4px ${withAlpha(m ? accent : c.green, 0.18)}`,
                                          transform: `scale(${m ? 0.5 + 0.5 * statusP : 1})`
                                        }
                                      }
                                    ),
                                    /* @__PURE__ */ jsx("span", { style: { color: c.text }, children: m ? "Merged" : "Open" }),
                                    /* @__PURE__ */ jsx("span", { style: { color: c.muted }, children: m ? `${author} merged ${commits} commits` : `${author} wants to merge ${commits} commits` })
                                  ]
                                },
                                String(m)
                              );
                            })
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "div",
                          {
                            style: flex(10, {
                              marginTop: 14,
                              fontFamily: monoFamily,
                              fontSize: 17,
                              color: c.muted,
                              opacity: L(3),
                              transform: `translateY(${(1 - L(3)) * 14}px)`
                            }),
                            children: [
                              /* @__PURE__ */ jsx(Icon, { name: "branch", size: 18, color: c.muted }),
                              /* @__PURE__ */ jsx("span", { children: branch }),
                              /* @__PURE__ */ jsx(Icon, { name: "arrow", size: 16, color: c.faint }),
                              /* @__PURE__ */ jsx("span", { style: { color: c.text }, children: base })
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "div",
                          {
                            style: flex(16, {
                              marginTop: 28,
                              paddingTop: 18,
                              boxShadow: `inset 0 1px 0 ${c.rule}`,
                              fontFamily: monoFamily,
                              fontSize: 17,
                              fontVariantNumeric: "tabular-nums",
                              color: c.muted,
                              opacity: L(4),
                              transform: `translateY(${(1 - L(4)) * 14}px)`
                            }),
                            children: [
                              /* @__PURE__ */ jsxs("span", { style: { color: c.green }, children: [
                                "+",
                                fmt(additions)
                              ] }),
                              /* @__PURE__ */ jsxs("span", { style: { color: c.muted }, children: [
                                "−",
                                fmt(deletions)
                              ] }),
                              /* @__PURE__ */ jsx("span", { style: { color: c.faint }, children: "·" }),
                              /* @__PURE__ */ jsx("span", { children: "23 files" }),
                              /* @__PURE__ */ jsx("span", { style: { color: c.faint }, children: "·" }),
                              /* @__PURE__ */ jsxs("span", { children: [
                                commits,
                                " commits"
                              ] })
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
                        left: cardX,
                        top: cardY,
                        width: cardW,
                        height: cardH,
                        borderRadius: 22,
                        background: c.card,
                        backdropFilter: c.dark ? "blur(28px)" : void 0,
                        boxShadow: c.depth,
                        overflow: "hidden",
                        opacity: ramp(frame, 4, 10),
                        transform: `translateY(${(1 - enterCard) * 48}px) scale(${0.97 + 0.03 * enterCard})`,
                        transformOrigin: "50% 0%"
                      },
                      children: [
                        /* @__PURE__ */ jsxs(
                          "div",
                          {
                            style: flex(14, {
                              height: HEAD,
                              padding: "0 24px",
                              boxShadow: `inset 0 -1px 0 ${c.rule}`,
                              fontSize: 17
                            }),
                            children: [
                              /* @__PURE__ */ jsx(Monogram, { name: reviewer, c }),
                              /* @__PURE__ */ jsx("span", { children: reviewer }),
                              /* @__PURE__ */ jsx("span", { style: { color: c.muted }, children: "approved these changes" }),
                              /* @__PURE__ */ jsx(
                                "span",
                                {
                                  style: {
                                    marginLeft: "auto",
                                    fontFamily: monoFamily,
                                    fontSize: 16,
                                    color: c.faint
                                  },
                                  children: "18m"
                                }
                              )
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "div",
                          {
                            style: flex(14, {
                              height: SUM,
                              padding: "0 24px",
                              fontSize: 17
                            }),
                            children: [
                              /* @__PURE__ */ jsx(
                                StatusGlyph,
                                {
                                  state: ok ? "done" : "running",
                                  pop: enable,
                                  frame,
                                  c
                                }
                              ),
                              /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: summary }),
                              /* @__PURE__ */ jsxs(
                                "span",
                                {
                                  style: {
                                    marginLeft: "auto",
                                    fontSize: 16,
                                    color: c.muted
                                  },
                                  children: [
                                    "No conflicts with ",
                                    base
                                  ]
                                }
                              )
                            ]
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "div",
                          {
                            style: {
                              height: rowsH * (1 - collapse),
                              overflow: "hidden",
                              opacity: 1 - ramp(frame, T.merged, 8, EXIT)
                            },
                            children: list.map((k, i) => {
                              const state = frame >= dones[i] ? "done" : frame >= starts[i] ? "running" : "queued";
                              const rowIn = ramp(frame, 8 + i * 3, 14);
                              return /* @__PURE__ */ jsxs(
                                "div",
                                {
                                  style: flex(14, {
                                    height: ROW,
                                    margin: "0 12px",
                                    padding: "0 12px",
                                    borderRadius: 12,
                                    background: i % 2 === 0 ? c.ghost : "transparent",
                                    opacity: rowIn,
                                    transform: `translateY(${(1 - rowIn) * 12}px)`
                                  }),
                                  children: [
                                    /* @__PURE__ */ jsx(
                                      StatusGlyph,
                                      {
                                        state,
                                        pop: sp(frame - dones[i], CHIP),
                                        frame,
                                        c
                                      }
                                    ),
                                    /* @__PURE__ */ jsx("span", { style: { fontFamily: monoFamily, fontSize: 17 }, children: k.name }),
                                    /* @__PURE__ */ jsx("span", { style: { fontSize: 16, color: c.faint }, children: k.workflow ?? "ci" }),
                                    /* @__PURE__ */ jsx(
                                      "span",
                                      {
                                        style: {
                                          marginLeft: "auto",
                                          fontFamily: monoFamily,
                                          fontSize: 16,
                                          color: state === "done" ? c.muted : c.faint,
                                          fontVariantNumeric: "tabular-nums"
                                        },
                                        children: state === "done" ? `${k.seconds ?? 20 + i * 17}s` : state === "running" ? "running" : "queued"
                                      }
                                    )
                                  ]
                                },
                                k.name
                              );
                            })
                          }
                        ),
                        /* @__PURE__ */ jsxs(
                          "div",
                          {
                            style: {
                              position: "relative",
                              height: FOOT,
                              boxShadow: `inset 0 1px 0 ${c.rule}`
                            },
                            children: [
                              footA > 1e-3 && /* @__PURE__ */ jsxs(
                                "div",
                                {
                                  style: flex(12, {
                                    position: "absolute",
                                    inset: 0,
                                    padding: "0 24px",
                                    opacity: footA,
                                    transform: `translateY(${(1 - footA) * -10}px)`,
                                    fontSize: 17,
                                    color: c.muted
                                  }),
                                  children: [
                                    /* @__PURE__ */ jsxs("span", { children: [
                                      "Squash ",
                                      commits,
                                      " commits into ",
                                      base
                                    ] }),
                                    /* @__PURE__ */ jsxs(
                                      "div",
                                      {
                                        style: {
                                          ...btn(true),
                                          marginLeft: "auto",
                                          opacity: 0.35 + 0.65 * clamp(enable),
                                          transform: `scale(${(0.96 + 0.04 * enable) * (1 - 0.04 * pressAt(T.mergeClick))})`
                                        },
                                        children: [
                                          /* @__PURE__ */ jsx(Icon, { name: "merge", size: 18, color: c.onSolid }),
                                          "Merge"
                                        ]
                                      }
                                    )
                                  ]
                                }
                              ),
                              footB > 1e-3 && /* @__PURE__ */ jsxs(
                                "div",
                                {
                                  style: flex(10, {
                                    position: "absolute",
                                    inset: 0,
                                    padding: "0 24px",
                                    opacity: clamp(footB),
                                    transform: `translateY(${(1 - footB) * 16}px)`,
                                    fontSize: 17
                                  }),
                                  children: [
                                    /* @__PURE__ */ jsxs("span", { style: { color: c.text }, children: [
                                      "Merge into ",
                                      base,
                                      "?"
                                    ] }),
                                    /* @__PURE__ */ jsx("div", { style: { ...btn(false), marginLeft: "auto" }, children: "Cancel" }),
                                    /* @__PURE__ */ jsxs(
                                      "div",
                                      {
                                        style: {
                                          ...btn(true),
                                          background: accent,
                                          color: "#FFFFFF",
                                          transform: `scale(${1 - 0.04 * pressAt(T.confirmClick)})`
                                        },
                                        children: [
                                          merging ? /* @__PURE__ */ jsx(
                                            Spinner,
                                            {
                                              color: "#FFFFFF",
                                              track: "rgba(255,255,255,0.3)",
                                              frame,
                                              size: 18
                                            }
                                          ) : null,
                                          merging ? "Merging" : "Confirm merge"
                                        ]
                                      }
                                    )
                                  ]
                                }
                              ),
                              isMerged && /* @__PURE__ */ jsxs(
                                "div",
                                {
                                  style: flex(14, {
                                    position: "absolute",
                                    inset: 0,
                                    padding: "0 24px",
                                    opacity: clamp(mergedIn * 1.4),
                                    transform: `translateY(${(1 - mergedIn) * 18}px)`,
                                    fontSize: 17
                                  }),
                                  children: [
                                    /* @__PURE__ */ jsx(
                                      "div",
                                      {
                                        style: flex(0, {
                                          width: 36,
                                          height: 36,
                                          borderRadius: 18,
                                          justifyContent: "center",
                                          background: accent,
                                          flexShrink: 0,
                                          transform: `scale(${0.6 + 0.4 * statusP})`
                                        }),
                                        children: /* @__PURE__ */ jsx(Icon, { name: "merge", size: 18, color: "#FFFFFF" })
                                      }
                                    ),
                                    /* @__PURE__ */ jsxs("div", { children: [
                                      /* @__PURE__ */ jsxs("div", { children: [
                                        "Merged into ",
                                        base
                                      ] }),
                                      /* @__PURE__ */ jsxs(
                                        "div",
                                        {
                                          style: {
                                            marginTop: 2,
                                            fontFamily: monoFamily,
                                            fontSize: 16,
                                            color: c.muted
                                          },
                                          children: [
                                            mergeSha,
                                            " · just now"
                                          ]
                                        }
                                      )
                                    ] }),
                                    /* @__PURE__ */ jsxs("div", { style: { ...btn(false), marginLeft: "auto" }, children: [
                                      /* @__PURE__ */ jsx(Icon, { name: "trash", size: 18, color: c.muted }),
                                      "Delete branch"
                                    ] })
                                  ]
                                }
                              )
                            ]
                          }
                        )
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx("div", { style: { opacity: curOpacity }, children: /* @__PURE__ */ jsx(Cursor, { x: cur.x, y: cur.y, press }) })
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
  PrMerge
};
