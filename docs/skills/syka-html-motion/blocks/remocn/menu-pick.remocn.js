/*
 * Menu Pick: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/menu-pick
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Rubik -> Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Rubik
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Rubik", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/menu-pick/index.tsx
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
var rubik = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var RED = "#E60012";
var THEMES = {
  dark: {
    ink: "#F4F2F1",
    soft: "rgba(244,242,241,0.56)",
    faint: "rgba(244,242,241,0.08)",
    onAccent: "#FFFFFF",
    panel: "rgba(16,13,14,0.9)",
    depth: "inset 0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.06), 0 2px 4px rgba(0,0,0,0.3), 0 24px 60px -12px rgba(0,0,0,0.6)",
    key: "rgba(244,242,241,0.14)",
    ground: "garnet",
    groundParams: void 0
  },
  light: {
    ink: "#141213",
    soft: "rgba(20,18,19,0.52)",
    faint: "rgba(20,18,19,0.07)",
    onAccent: "#FFFFFF",
    panel: "rgba(255,255,255,0.94)",
    depth: "inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 2px rgba(40,10,14,0.06), 0 24px 56px -16px rgba(60,12,20,0.22)",
    key: "rgba(20,18,19,0.1)",
    ground: void 0,
    groundParams: {
      kind: "silk",
      colors: ["#f0a8a0", "#fff4ef", "#ffc9c2"],
      background: "#f3efec",
      loopSeconds: 28,
      scale: 0.55,
      warp: 0.3,
      blur: 0.5,
      seed: 2
    }
  }
};
var ROW_IN = 3;
var ROWS_AT = 4;
var CURSOR_AT = 14;
var HOP_GAPS = [10, 9, 7, 7];
var CONFIRM_GAP = 9;
var BLINK = 3;
var BLINKS = 2;
var DIM = 0.3;
var EASE_ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var EASE_MOVE = Easing.bezier(0.65, 0, 0.35, 1);
var SPRING_HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var SPRING_CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var SPRING_HOP = { mass: 0.5, damping: 16, stiffness: 260 };
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function estimateEm(text) {
  let w = 0;
  for (const ch of text) {
    if (ch === " ") w += 0.26;
    else if (/[ilIj.,'’!|]/.test(ch)) w += 0.27;
    else if (/[mwMW]/.test(ch)) w += 0.86;
    else if (/[A-Z]/.test(ch)) w += 0.68;
    else w += 0.56;
  }
  return w;
}
function hopRoute(count, pick) {
  if (count <= 1) return [0];
  const route = [0];
  const near = Math.max(0, Math.min(count - 1, pick === 0 ? 1 : pick - 1));
  const steps = [near, pick, near, pick];
  for (const s of steps) if (s !== route[route.length - 1]) route.push(s);
  if (route[route.length - 1] !== pick) route.push(pick);
  return route;
}
function Chevron({ size, color }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
      children: /* @__PURE__ */ jsx("path", { d: "M9 5.5 15.5 12 9 18.5", vectorEffect: "non-scaling-stroke" })
    }
  );
}
function MenuPick({
  prompt = "Choose your launch",
  options = ["Keyframe every beat", "Wait on an agency", "Install the scenes"],
  pick = 2,
  accent = RED,
  background,
  speed = 1,
  theme = "dark",
  ground,
  groundParams
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H, fps } = useVideoConfig();
  const c = THEMES[theme];
  const list = options.length > 0 ? options : ["Start"];
  const n = list.length;
  const chosen = Math.max(0, Math.min(n - 1, Math.round(pick)));
  const transparent = background === "transparent";
  const preset = ground ?? (groundParams ? void 0 : c.ground);
  const gParams = groundParams ?? c.groundParams;
  const portrait = H > W * 1.1;
  const panelW = portrait ? W * 0.86 : W * 0.6;
  const panelPad = portrait ? W * 0.03 : W * 0.0125;
  const panelR = panelPad + (portrait ? W * 0.022 : W * 94e-4);
  const rowR = panelR - panelPad;
  const rowPadX = portrait ? W * 0.04 : W * 0.022;
  const chevS = portrait ? W * 0.05 : H * 0.042;
  const widest = Math.max(...list.map(estimateEm));
  const inner = panelW - panelPad * 2 - rowPadX * 2 - chevS * 1.6;
  const F = Math.min(portrait ? W * 0.068 : H * 0.064, inner / widest);
  const rowH = F * (portrait ? 2.2 : 2.05);
  const smallFs = portrait ? W * 0.034 : H * 0.03;
  const headH = smallFs * 3.6;
  const footH = smallFs * 3.4;
  const panelH = panelPad * 2 + headH + rowH * n + footH;
  const panelX = (W - panelW) / 2;
  const panelY = (H - panelH) / 2;
  const rowsTop = panelPad + headH;
  const rowW = panelW - panelPad * 2;
  const route = hopRoute(n, chosen);
  const hopAt = [CURSOR_AT];
  for (let i = 1; i < route.length; i++) {
    hopAt.push(hopAt[i - 1] + HOP_GAPS[Math.min(i - 1, HOP_GAPS.length - 1)]);
  }
  let pos = route[0];
  for (let i = 1; i < route.length; i++) {
    const s = spring({ frame: t - hopAt[i], fps, config: SPRING_HOP });
    pos += (route[i] - route[i - 1]) * s;
  }
  const confirmAt = hopAt[hopAt.length - 1] + CONFIRM_GAP;
  const blinkEnd = confirmAt + BLINK * 2 * BLINKS;
  const blinking = t >= confirmAt && t < blinkEnd;
  const blinkOff = blinking && Math.floor((t - confirmAt) / BLINK) % 2 === 0;
  const cursorIn = interpolate(t, [CURSOR_AT, CURSOR_AT + 6], [0, 1], {
    ...CLAMP,
    easing: EASE_ENTER
  });
  const press = spring({ frame: t - confirmAt, fps, config: SPRING_CHIP }) - spring({ frame: t - confirmAt - 5, fps, config: SPRING_CHIP });
  const barScale = 1 - 0.04 * press;
  const settle = interpolate(t, [blinkEnd, blinkEnd + 10], [0, 1], {
    ...CLAMP,
    easing: EASE_MOVE
  });
  const panelIn = spring({ frame: t, fps, config: SPRING_HEAVY });
  const panelO = interpolate(t, [0, 8], [0, 1], {
    ...CLAMP,
    easing: EASE_ENTER
  });
  const headIn = interpolate(t, [2, 14], [0, 1], {
    ...CLAMP,
    easing: EASE_ENTER
  });
  const footIn = interpolate(
    t,
    [ROWS_AT + n * ROW_IN, ROWS_AT + n * ROW_IN + 12],
    [0, 1],
    {
      ...CLAMP,
      easing: EASE_ENTER
    }
  );
  const rowIn = (i) => interpolate(t, [ROWS_AT + i * ROW_IN, ROWS_AT + i * ROW_IN + 12], [0, 1], {
    ...CLAMP,
    easing: EASE_ENTER
  });
  const barY = rowsTop + pos * rowH;
  const rowText = (onBar) => list.map((label, i) => {
    const p = rowIn(i);
    const dim = i === chosen ? 1 : 1 - (1 - DIM) * settle;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: panelPad,
          top: rowsTop + i * rowH,
          width: rowW,
          height: rowH,
          paddingLeft: rowPadX,
          paddingRight: rowPadX * 0.7,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: p * (onBar ? 1 : dim),
          transform: `translateY(${(1 - p) * rowH * 0.3}px)`,
          color: onBar ? c.onAccent : c.ink
        },
        children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                fontFamily: rubik.fontFamily,
                fontWeight: 400,
                fontSize: F,
                lineHeight: 1,
                letterSpacing: "-0.02em",
                whiteSpace: "pre"
              },
              children: label
            }
          ),
          onBar ? /* @__PURE__ */ jsx(Chevron, { size: chevS, color: c.onAccent }) : null
        ]
      },
      `r${i}`
    );
  });
  const Key = ({ k, label }) => /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "center",
        gap: smallFs * 0.5
      },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              width: smallFs * 1.5,
              height: smallFs * 1.5,
              borderRadius: 999,
              backgroundColor: c.key,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: smallFs * 0.82,
              color: c.ink
            },
            children: k
          }
        ),
        /* @__PURE__ */ jsx("span", { children: label })
      ]
    }
  );
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        background: transparent ? "transparent" : background,
        overflow: "hidden"
      },
      children: [
        transparent || background ? null : /* @__PURE__ */ jsx(
          GshGround,
          {
            preset,
            params: gParams,
            timeOffset: theme === "light" ? 6 : 4,
            timeScale: 0.5
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: panelX,
              top: panelY,
              width: panelW,
              height: panelH,
              borderRadius: panelR,
              backgroundColor: c.panel,
              boxShadow: c.depth,
              opacity: panelO,
              transform: `translateY(${(1 - panelIn) * H * 0.05}px) scale(${0.97 + 0.03 * panelIn})`,
              fontFamily: rubik.fontFamily,
              overflow: "hidden"
            },
            children: [
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: panelPad + rowPadX,
                    right: panelPad + rowPadX,
                    top: panelPad,
                    height: headH,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontWeight: 400,
                    fontSize: smallFs,
                    letterSpacing: "-0.005em",
                    color: c.soft,
                    opacity: headIn,
                    transform: `translateY(${(1 - headIn) * smallFs * 0.6}px)`
                  },
                  children: [
                    /* @__PURE__ */ jsx("span", { style: { color: c.ink }, children: prompt }),
                    /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: `${Math.min(n, Math.round(pos) + 1)} / ${n}` })
                  ]
                }
              ),
              list.slice(1).map((label, i) => /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: panelPad + rowPadX,
                    right: panelPad + rowPadX,
                    top: rowsTop + (i + 1) * rowH,
                    height: 1,
                    backgroundColor: c.faint,
                    opacity: rowIn(i + 1)
                  }
                },
                `d-${label}`
              )),
              rowText(false),
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: panelPad,
                    top: barY,
                    width: rowW,
                    height: rowH,
                    borderRadius: rowR,
                    overflow: "hidden",
                    backgroundColor: accent,
                    opacity: blinkOff ? 0 : cursorIn,
                    transform: `scale(${barScale * (0.96 + 0.04 * cursorIn)})`
                  },
                  children: /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        position: "absolute",
                        left: -panelPad,
                        top: -barY,
                        width: panelW,
                        height: panelH
                      },
                      children: rowText(true)
                    }
                  )
                }
              ),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: panelPad + rowPadX,
                    right: panelPad + rowPadX,
                    bottom: panelPad,
                    height: footH,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: smallFs * 1.6,
                    fontWeight: 400,
                    fontSize: smallFs,
                    color: c.soft,
                    opacity: footIn
                  },
                  children: [
                    /* @__PURE__ */ jsx(Key, { k: "B", label: "Back" }),
                    /* @__PURE__ */ jsx(Key, { k: "A", label: "Select" })
                  ]
                }
              )
            ]
          }
        )
      ]
    }
  );
}
export {
  MenuPick
};
