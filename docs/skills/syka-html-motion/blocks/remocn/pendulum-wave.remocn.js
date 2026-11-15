/*
 * Pendulum Wave: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pendulum-wave
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/pendulum-wave/index.tsx
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var pendulumWaveDefaults = {
  count: 15,
  cycles: 10,
  loopFrames: 450,
  speed: 1,
  background: "#111111",
  color: "#FFFFFF",
  accent: "#E5322D",
  showGuides: true
};
var TAU = Math.PI * 2;
var SMEAR_FRAMES = 4;
var SMEAR_SAMPLES = 6;
var fmt = (n) => Math.round(n * 10) / 10;
function smoothPath(points) {
  if (points.length < 2) return "";
  let d = `M ${fmt(points[0].x)} ${fmt(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(p2.x)} ${fmt(p2.y)}`;
  }
  return d;
}
var circle = (x, y, r) => `M ${fmt(x - r)} ${fmt(y)} a ${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(r * 2)} 0 a ${fmt(r)} ${fmt(r)} 0 1 0 ${fmt(-r * 2)} 0`;
function PendulumWave({
  count = pendulumWaveDefaults.count,
  cycles = pendulumWaveDefaults.cycles,
  loopFrames = pendulumWaveDefaults.loopFrames,
  speed = pendulumWaveDefaults.speed,
  background = pendulumWaveDefaults.background,
  color = pendulumWaveDefaults.color,
  accent = pendulumWaveDefaults.accent,
  showGuides = pendulumWaveDefaults.showGuides
}) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const n = Math.max(2, Math.round(count));
  const loop = Math.max(1, loopFrames);
  const time = frame * speed;
  const marginX = width * 0.1;
  const gap = (width - marginX * 2) / (n - 1);
  const amp = height * 0.3;
  const cy = height / 2;
  const r0 = Math.min(gap * 0.3, height * 0.022);
  const unit = Math.min(width, height) / 720;
  const phaseAt = (i, t) => TAU * t * (cycles + i) / loop;
  const bobs = Array.from({ length: n }, (_, i) => {
    const c = Math.cos(phaseAt(i, time));
    return { x: marginX + i * gap, y: cy - amp * c, r: r0 * (1 - 0.22 * c) };
  });
  let smear = "";
  for (let i = 0; i < n; i++) {
    const x = fmt(bobs[i].x);
    for (let s = 0; s <= SMEAR_SAMPLES; s++) {
      const t = time - SMEAR_FRAMES * speed * s / SMEAR_SAMPLES;
      const y = fmt(cy - amp * Math.cos(phaseAt(i, t)));
      smear += `${s === 0 ? "M" : "L"} ${x} ${y} `;
    }
  }
  const tracks = bobs.map((b) => `M ${fmt(b.x)} ${fmt(cy - amp)} V ${fmt(cy + amp)}`).join(" ");
  const ticks = bobs.map(
    (b) => circle(b.x, cy - amp, 2.2 * unit) + circle(b.x, cy + amp, 2.2 * unit)
  ).join(" ");
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { backgroundColor: background }, children: /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": "Pendulum wave",
      style: { display: "block" },
      children: [
        showGuides ? /* @__PURE__ */ jsxs("g", { stroke: color, fill: "none", children: [
          /* @__PURE__ */ jsx(
            "path",
            {
              d: `M ${fmt(marginX - gap)} ${cy} H ${fmt(width - marginX + gap)}`,
              strokeOpacity: 0.14,
              strokeWidth: unit
            }
          ),
          /* @__PURE__ */ jsx(
            "path",
            {
              d: tracks,
              strokeOpacity: 0.08,
              strokeWidth: unit,
              strokeDasharray: `${2 * unit} ${6 * unit}`
            }
          ),
          /* @__PURE__ */ jsx("path", { d: ticks, fill: color, fillOpacity: 0.25, stroke: "none" })
        ] }) : null,
        /* @__PURE__ */ jsx(
          "path",
          {
            d: smoothPath(bobs),
            fill: "none",
            stroke: accent,
            strokeWidth: 2.5 * unit,
            strokeLinecap: "round",
            strokeOpacity: 0.85
          }
        ),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: smear,
            fill: "none",
            stroke: color,
            strokeOpacity: 0.13,
            strokeWidth: r0 * 0.9,
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: bobs.map((b) => circle(b.x, b.y, b.r)).join(" "),
            fill: color
          }
        )
      ]
    }
  ) });
}
export {
  PendulumWave,
  pendulumWaveDefaults
};
