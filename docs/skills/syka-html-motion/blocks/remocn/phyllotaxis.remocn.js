/*
 * Phyllotaxis: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/phyllotaxis
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/phyllotaxis/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var phyllotaxisDefaults = {
  count: 420,
  size: 1,
  growFrames: 60,
  pulseFrames: 45,
  arm: 21,
  rotation: 4,
  speed: 1,
  background: "#111111",
  color: "#FFFFFF",
  accent: "#E5322D"
};
var GOLDEN = 137.508 * Math.PI / 180;
var POP = 10;
var pop = Easing.out(Easing.back(2.2));
var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var fmt = (n) => Math.round(n * 10) / 10;
var dot = (x, y, r) => `M ${fmt(x - r)} ${fmt(y)} a ${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(r * 2)} 0 a ${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(-r * 2)} 0 `;
function Phyllotaxis({
  count = phyllotaxisDefaults.count,
  size = phyllotaxisDefaults.size,
  growFrames = phyllotaxisDefaults.growFrames,
  pulseFrames = phyllotaxisDefaults.pulseFrames,
  arm = phyllotaxisDefaults.arm,
  rotation = phyllotaxisDefaults.rotation,
  speed = phyllotaxisDefaults.speed,
  background = phyllotaxisDefaults.background,
  color = phyllotaxisDefaults.color,
  accent = phyllotaxisDefaults.accent
}) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const n = Math.max(1, Math.round(count));
  const step = Math.max(1, Math.round(arm));
  const time = frame * speed;
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) * 0.44;
  const c = maxR / Math.sqrt(n);
  const spin = rotation * Math.PI * time / 180 / fps;
  const grown = (i) => {
    const at = growFrames * Math.sqrt(i / n);
    return pop(Math.min(1, Math.max(0, (time - at) / POP)));
  };
  const armIn = interpolate(time, [growFrames, growFrames + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic)
  });
  const since = time - growFrames - 10;
  const pulse = since > 0 ? since / Math.max(1, pulseFrames) % 1 : -1;
  let plain = "";
  let red = "";
  let spine = "";
  for (let i = 1; i <= n; i++) {
    const s = grown(i);
    if (s <= 0) continue;
    const radius = c * Math.sqrt(i);
    const theta = i * GOLDEN + spin;
    const x = cx + Math.cos(theta) * radius;
    const y = cy + Math.sin(theta) * radius;
    const base = c * 0.42 * size * (0.55 + 0.45 * Math.sqrt(i / n));
    const onArm = i % step === 0 && armIn > 0;
    if (!onArm) {
      plain += dot(x, y, base * s);
      continue;
    }
    const u = Math.sqrt(i / n);
    const bump = pulse >= 0 ? Math.exp(-(((u - pulse * 1.4 + 0.2) / 0.09) ** 2)) : 0;
    red += dot(x, y, base * s * (1 + 0.25 * armIn + bump * 0.9));
    spine += `${spine ? "L" : "M"} ${fmt(x)} ${fmt(y)} `;
  }
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { backgroundColor: background }, children: /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": "Phyllotaxis spiral",
      style: { display: "block" },
      children: [
        /* @__PURE__ */ jsx("path", { d: plain, fill: color }),
        spine ? /* @__PURE__ */ jsx(
          "path",
          {
            d: spine,
            fill: "none",
            stroke: accent,
            strokeOpacity: 0.35 * armIn,
            strokeWidth: Math.min(width, height) / 720
          }
        ) : null,
        /* @__PURE__ */ jsx("path", { d: red, fill: color, fillOpacity: 1 - armIn }),
        /* @__PURE__ */ jsx("path", { d: red, fill: accent, fillOpacity: armIn })
      ]
    }
  ) });
}
export {
  Phyllotaxis,
  phyllotaxisDefaults
};
