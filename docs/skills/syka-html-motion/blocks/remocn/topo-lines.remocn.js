/*
 * Topo Lines: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/topo-lines
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/topo-lines/index.tsx
import { useMemo } from "react";
import {
  AbsoluteFill,
  random,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var topoLinesDefaults = {
  levels: 16,
  peaks: 3,
  highlight: 9,
  indexEvery: 4,
  resolution: 90,
  loopFrames: 300,
  seed: 2,
  speed: 1,
  background: "#111111",
  color: "#FFFFFF",
  accent: "#E5322D"
};
var TAU = Math.PI * 2;
var REACH = 0.95;
var SOFT = 0.045;
function makeTerrain(seed, peaks, w, h) {
  const r = (k) => random(`topo-lines-${seed}-${k}`);
  const m = Math.max(1, Math.round(peaks));
  const turn = r("turn") * TAU;
  const list = Array.from({ length: m }, (_, k) => {
    const a = turn + k * TAU / m + (r(`j${k}`) - 0.5) * 0.8;
    const spread = m === 1 ? 0.06 : 0.24 + r(`d${k}`) * 0.06;
    return {
      x: w / 2 + Math.cos(a) * spread * w,
      y: h / 2 + Math.sin(a) * spread * h * 1.1,
      amp: k === 0 ? 1 : 0.7 + r(`a${k}`) * 0.22,
      phase: r(`p${k}`) * TAU,
      orbit: 0.025 + r(`o${k}`) * 0.025,
      lobes: [r(`l2${k}`) * TAU, r(`l3${k}`) * TAU]
    };
  });
  const ripples = Array.from({ length: 3 }, (_, k) => ({
    fx: (r(`rx${k}`) * 2 - 1) * (3 + k * 2),
    fy: (r(`ry${k}`) * 2 - 1) * (3 + k * 2),
    phase: r(`rp${k}`) * TAU
  }));
  return (x, y, tau) => {
    let sum = 0;
    for (const p of list) {
      const px = p.x + Math.cos(tau + p.phase) * p.orbit;
      const py = p.y + Math.sin(tau + p.phase) * p.orbit;
      const dx = x - px;
      const dy = y - py;
      const theta = Math.atan2(dy, dx);
      const warp = 1 + 0.14 * Math.sin(2 * theta + p.lobes[0] + tau) + 0.08 * Math.sin(3 * theta + p.lobes[1] - tau);
      const amp = p.amp * (1 + 0.05 * Math.sin(tau + p.phase));
      const v2 = amp - Math.hypot(dx, dy) * warp / REACH;
      sum += Math.exp(v2 / SOFT);
    }
    let v = SOFT * Math.log(sum);
    for (const q of ripples) {
      v += 0.03 * Math.sin(q.fx * x + q.fy * y + q.phase + Math.sin(tau + q.phase) * 1.4);
    }
    return v;
  };
}
var fmt = (n) => Math.round(n * 10) / 10;
function TopoLines({
  levels = topoLinesDefaults.levels,
  peaks = topoLinesDefaults.peaks,
  highlight = topoLinesDefaults.highlight,
  indexEvery = topoLinesDefaults.indexEvery,
  resolution = topoLinesDefaults.resolution,
  loopFrames = topoLinesDefaults.loopFrames,
  seed = topoLinesDefaults.seed,
  speed = topoLinesDefaults.speed,
  background = topoLinesDefaults.background,
  color = topoLinesDefaults.color,
  accent = topoLinesDefaults.accent
}) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const unit = Math.min(width, height);
  const w = width / unit;
  const h = height / unit;
  const terrain = useMemo(
    () => makeTerrain(seed, peaks, w, h),
    [seed, peaks, w, h]
  );
  const tau = TAU * frame * speed / Math.max(1, loopFrames);
  const step = 1 / Math.max(20, resolution);
  const nx = Math.ceil(w / step) + 1;
  const ny = Math.ceil(h / step) + 1;
  const field = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      field[j * nx + i] = terrain(i * step, j * step, tau);
    }
  }
  const count = Math.max(1, Math.round(levels));
  const thresholds = Array.from(
    { length: count },
    (_, l) => 0.04 + l * 0.9 / count
  );
  const paths = { plain: "", index: "", accent: "" };
  const s = step * unit;
  const X = (i) => fmt(i * s);
  const Y = (j) => fmt(j * s);
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = field[j * nx + i];
      const b = field[j * nx + i + 1];
      const c = field[(j + 1) * nx + i + 1];
      const d = field[(j + 1) * nx + i];
      const lo = Math.min(a, b, c, d);
      const hi = Math.max(a, b, c, d);
      for (let l = 0; l < count; l++) {
        const t = thresholds[l];
        if (t < lo || t >= hi) continue;
        const code = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
        const top = () => `${X(i + (t - a) / (b - a))} ${Y(j)}`;
        const right = () => `${X(i + 1)} ${Y(j + (t - b) / (c - b))}`;
        const bottom = () => `${X(i + (t - d) / (c - d))} ${Y(j + 1)}`;
        const left = () => `${X(i)} ${Y(j + (t - a) / (d - a))}`;
        let seg = "";
        switch (code) {
          case 1:
          case 14:
            seg = `M ${left()} L ${bottom()} `;
            break;
          case 2:
          case 13:
            seg = `M ${bottom()} L ${right()} `;
            break;
          case 3:
          case 12:
            seg = `M ${left()} L ${right()} `;
            break;
          case 4:
          case 11:
            seg = `M ${top()} L ${right()} `;
            break;
          case 6:
          case 9:
            seg = `M ${top()} L ${bottom()} `;
            break;
          case 7:
          case 8:
            seg = `M ${left()} L ${top()} `;
            break;
          case 5:
            seg = `M ${left()} L ${top()} M ${bottom()} L ${right()} `;
            break;
          case 10:
            seg = `M ${top()} L ${right()} M ${left()} L ${bottom()} `;
            break;
        }
        if (l === highlight) paths.accent += seg;
        else if (indexEvery > 0 && (l + 1) % indexEvery === 0)
          paths.index += seg;
        else paths.plain += seg;
      }
    }
  }
  const px = unit / 720;
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { backgroundColor: background }, children: /* @__PURE__ */ jsx(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": "Topographic contour lines",
      style: { display: "block" },
      children: /* @__PURE__ */ jsxs("g", { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", children: [
        /* @__PURE__ */ jsx(
          "path",
          {
            d: paths.plain,
            stroke: color,
            strokeOpacity: 0.38,
            strokeWidth: 1.1 * px
          }
        ),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: paths.index,
            stroke: color,
            strokeOpacity: 0.85,
            strokeWidth: 1.8 * px
          }
        ),
        /* @__PURE__ */ jsx("path", { d: paths.accent, stroke: accent, strokeWidth: 2.6 * px })
      ] })
    }
  ) });
}
export {
  TopoLines,
  topoLinesDefaults
};
