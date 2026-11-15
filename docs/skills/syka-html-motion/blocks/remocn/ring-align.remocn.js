/*
 * Ring Align: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ring-align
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

// ../references/remocn/registry/remocn/ring-align/index.tsx
import { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: display } = loadFont("normal", {
  weights: ["500"],
  subsets: ["latin"]
});
var FIRST_LOCK = 30;
var LOCK_STEP = 8;
var BEAM_GAP = 4;
var BEAM = 14;
var TAIL_DELAY = 8;
var TAIL = 16;
var HOLD = 32;
var ringAlignLength = (rings = 6) => FIRST_LOCK + (rings - 1) * LOCK_STEP + BEAM_GAP + TAIL_DELAY + TAIL + HOLD;
var LOCK = Easing.bezier(0.3, 0.55, 0.32, 1.05);
var WIPE = Easing.bezier(0.22, 1, 0.36, 1);
var TAIL_EASE = Easing.bezier(0.55, 0, 0.25, 1);
var CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function circle(x, y, r) {
  const rs = r.toFixed(2);
  const d = (2 * r).toFixed(2);
  return `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${rs} ${rs} 0 1 0 ${d} 0a${rs} ${rs} 0 1 0 -${d} 0`;
}
function wrap(a) {
  let v = a % (Math.PI * 2);
  if (v > Math.PI) v -= Math.PI * 2;
  if (v < -Math.PI) v += Math.PI * 2;
  return v;
}
var GLOW = ["#f3f1ff", "#9db4ff", "#5a46cb", "#1d1240"];
function Grain({ opacity, light }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      style: { position: "absolute", inset: 0, pointerEvents: "none" },
      "aria-hidden": true,
      children: [
        /* @__PURE__ */ jsxs("filter", { id: `${uid}-grain`, children: [
          /* @__PURE__ */ jsx(
            "feTurbulence",
            {
              type: "fractalNoise",
              baseFrequency: 0.85,
              numOctaves: 2,
              seed: 3
            }
          ),
          /* @__PURE__ */ jsx(
            "feColorMatrix",
            {
              type: "matrix",
              values: "0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1 0"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "rect",
          {
            width: "100%",
            height: "100%",
            filter: `url(#${uid}-grain)`,
            opacity,
            style: { mixBlendMode: light ? "multiply" : "screen" }
          }
        )
      ]
    }
  );
}
function RingAlign({
  word = "Aligned.",
  rings = 6,
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const t = useCurrentFrame() * speed;
  const { width: W, height: H } = useVideoConfig();
  const isLight = theme === "light";
  const bg = isLight ? "#F5F4F0" : "#0A0A0B";
  const ink = isLight ? "#141416" : "#EEEEF0";
  const u = Math.min(W, H) / 720;
  const n = Math.max(3, Math.min(9, Math.round(rings)));
  const cx = W / 2;
  const cy = H / 2;
  const band = H * 0.175;
  const pad = 9 * u;
  const rIn = H * 0.165;
  const rOut = H * 0.44;
  const dotR = 3.1 * u;
  const pitch = 17 * u;
  const lastLock = FIRST_LOCK + (n - 1) * LOCK_STEP;
  const beamStart = lastLock + BEAM_GAP;
  const ringPaths = [];
  for (let k = 0; k < n; k++) {
    const r = rOut - (rOut - rIn) * k / (n - 1);
    const count = Math.round(Math.PI * 2 * r / pitch);
    const gap = 2 * Math.asin(Math.min(0.98, (band / 2 + pad) / r));
    const lockAt = FIRST_LOCK + k * LOCK_STEP;
    const dir = k % 2 === 0 ? 1 : -1;
    const offset = dir * Math.PI * (1.35 + hash(k * 4.1) * 0.5);
    const x = Math.min(1, Math.max(0, t / lockAt));
    let rot = offset * (1 - LOCK(x));
    const since = t - lockAt;
    if (since > 0) {
      rot += -dir * 0.012 * Math.sin(since / 7 * Math.PI) * Math.exp(-since / 4);
    }
    const lit = interpolate(since, [-2, 6], [0.42, 1], CLAMP);
    const segs = [];
    for (let j = 0; j < count; j++) {
      const a = j / count * Math.PI * 2 + rot;
      const local = wrap(j / count * Math.PI * 2);
      const toSlot = Math.min(Math.abs(local), Math.abs(wrap(local - Math.PI)));
      if (toSlot < gap / 2) continue;
      segs.push(circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, dotR));
    }
    ringPaths.push({ d: segs.join(""), opacity: lit });
  }
  const head = W * WIPE(interpolate(t, [beamStart, beamStart + BEAM], [0, 1], CLAMP));
  const tail = W * TAIL_EASE(
    interpolate(
      t,
      [beamStart + TAIL_DELAY, beamStart + TAIL_DELAY + TAIL],
      [0, 1],
      CLAMP
    )
  );
  const fontSize = band * 0.72;
  const dot = word.endsWith(".");
  const body = dot ? word.slice(0, -1) : word;
  const [g0, g1, g2, g3] = GLOW;
  const drift = interpolate(t, [beamStart, ringAlignLength(n)], [0, 1], CLAMP);
  const wordFill = isLight ? `linear-gradient(90deg, ${g2} ${(-10 + 20 * drift).toFixed(1)}%, ${g3} ${(45 + 10 * drift).toFixed(1)}%, ${g2} ${(110 + 10 * drift).toFixed(1)}%)` : `linear-gradient(90deg, ${g1} ${(-10 + 20 * drift).toFixed(1)}%, ${g0} ${(45 + 10 * drift).toFixed(1)}%, ${g1} ${(110 + 10 * drift).toFixed(1)}%)`;
  const beamFill = `linear-gradient(90deg, ${g3} 0%, ${g2} 45%, color-mix(in oklab, ${g2} 55%, ${g1}) 88%, ${g1} 98%, ${g0} 100%)`;
  const wordLayer = (fill, l, r) => /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "absolute",
        left: 0,
        top: cy - band / 2,
        width: W,
        height: band,
        clipPath: `inset(0 ${(W - r).toFixed(1)}px 0 ${l.toFixed(1)}px)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      },
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            fontFamily: display,
            fontWeight: 500,
            fontSize,
            letterSpacing: "-0.035em",
            lineHeight: 1.1,
            whiteSpace: "nowrap",
            paddingBottom: fontSize * 0.04,
            paddingRight: fontSize * 0.04,
            backgroundImage: fill,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent"
          },
          children: [
            body,
            dot ? /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  WebkitTextFillColor: fill.includes("#FFFFFF") ? "#FFFFFF" : accent
                },
                children: "."
              }
            ) : null
          ]
        }
      )
    }
  );
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        backgroundColor: bg,
        backgroundImage: isLight ? `radial-gradient(34% 58% at 50% 50%, color-mix(in oklab, ${GLOW[1]} 16%, transparent) 0%, transparent 100%), radial-gradient(70% 70% at 50% 50%, #FBFAF7 0%, ${bg} 72%)` : `radial-gradient(34% 58% at 50% 50%, color-mix(in oklab, ${GLOW[2]} 22%, transparent) 0%, transparent 100%), radial-gradient(70% 70% at 50% 50%, #121215 0%, ${bg} 72%)`,
        overflow: "hidden"
      },
      children: [
        /* @__PURE__ */ jsx(
          "svg",
          {
            width: W,
            height: H,
            viewBox: `0 0 ${W} ${H}`,
            style: { position: "absolute", inset: 0 },
            "aria-hidden": true,
            children: ringPaths.map((p, k) => /* @__PURE__ */ jsx(
              "path",
              {
                d: p.d,
                fill: ink,
                opacity: p.opacity
              },
              `ring-${k.toString()}`
            ))
          }
        ),
        tail > 0 ? wordLayer(wordFill, 0, tail) : null,
        head > tail + 0.5 ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: tail,
              top: cy - band / 2,
              width: head - tail,
              height: band,
              backgroundImage: beamFill
            }
          }
        ) : null,
        head > tail + 0.5 ? wordLayer("linear-gradient(#FFFFFF, #FFFFFF)", tail, head) : null,
        /* @__PURE__ */ jsx(Grain, { opacity: isLight ? 0.045 : 0.06, light: isLight })
      ]
    }
  );
}
export {
  RingAlign,
  ringAlignLength
};
