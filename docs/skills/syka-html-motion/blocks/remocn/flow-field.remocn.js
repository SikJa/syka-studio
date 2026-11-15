/*
 * Flow Field: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/flow-field
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/flow-field/index.tsx
import { useMemo } from "react";
import {
  AbsoluteFill,
  random,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx } from "react/jsx-runtime";
var flowFieldDefaults = {
  particles: 300,
  trailLength: 72,
  loopFrames: 300,
  lifeFrames: 150,
  accentRatio: 0.1,
  strokeWidth: 1.4,
  seed: 1,
  speed: 1,
  background: "#111111",
  color: "#FFFFFF",
  accent: "#E5322D"
};
var TAU = Math.PI * 2;
var WAVES = 4;
var STEP = 42e-4;
var BUCKETS = 6;
function makeField(seed) {
  const r = (key) => random(`flow-field-${seed}-${key}`);
  const base = r("base") * TAU;
  const waves = Array.from({ length: WAVES }, (_, k) => ({
    fx: (r(`fx${k}`) * 2 - 1) * (0.9 + k * 0.8),
    fy: (r(`fy${k}`) * 2 - 1) * (0.9 + k * 0.8),
    phase: r(`ph${k}`) * TAU,
    drift: 0.6 + r(`dr${k}`) * 0.9,
    amp: 1.6 / (1 + k * 1.4)
  }));
  return (x, y, tau) => {
    let a = base;
    for (const w of waves) {
      a += w.amp * Math.sin(
        w.fx * x + w.fy * y + w.phase + w.drift * Math.sin(tau + w.phase)
      );
    }
    return a;
  };
}
var fmt = (n) => Math.round(n * 10) / 10;
function FlowField({
  particles = flowFieldDefaults.particles,
  trailLength = flowFieldDefaults.trailLength,
  loopFrames = flowFieldDefaults.loopFrames,
  lifeFrames = flowFieldDefaults.lifeFrames,
  accentRatio = flowFieldDefaults.accentRatio,
  strokeWidth = flowFieldDefaults.strokeWidth,
  seed = flowFieldDefaults.seed,
  speed = flowFieldDefaults.speed,
  background = flowFieldDefaults.background,
  color = flowFieldDefaults.color,
  accent = flowFieldDefaults.accent
}) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const field = useMemo(() => makeField(seed), [seed]);
  const unit = Math.min(width, height);
  const spanX = width / unit;
  const spanY = height / unit;
  const loop = Math.max(1, Math.round(loopFrames));
  const lives = Math.max(1, Math.round(loop / Math.max(1, lifeFrames)));
  const life = loop / lives;
  const trail = Math.max(2, Math.min(trailLength, life * 0.6));
  const travel = life - trail;
  const time = frame * speed;
  const paths = {
    color: new Array(BUCKETS).fill(""),
    accent: new Array(BUCKETS).fill("")
  };
  const pts = [];
  for (let i = 0; i < particles; i++) {
    const offset = random(`flow-field-${seed}-off-${i}`) * life;
    const local = time + offset;
    const cycle = Math.floor(local / life);
    const age = local - cycle * life;
    const head = Math.min(age, travel);
    const tail = Math.max(0, age - trail);
    if (head - tail < 0.05) continue;
    const slot = (cycle % lives + lives) % lives;
    const key = `flow-field-${seed}-p${i}-c${slot}`;
    let x = -0.08 + random(`${key}-x`) * (spanX + 0.16);
    let y = -0.08 + random(`${key}-y`) * (spanY + 0.16);
    const birth = time - age;
    pts.length = 0;
    pts.push(x, y);
    const steps = Math.ceil(head);
    for (let s = 0; s < steps; s++) {
      const a = field(x, y, TAU * (birth + s) / loop);
      x += Math.cos(a) * STEP;
      y += Math.sin(a) * STEP;
      pts.push(x, y);
    }
    const at = (k) => {
      const j = Math.min(Math.floor(k), steps - 1);
      const f = k - j;
      if (j < 0) return [pts[0], pts[1]];
      return [
        pts[j * 2] + (pts[j * 2 + 2] - pts[j * 2]) * f,
        pts[j * 2 + 1] + (pts[j * 2 + 3] - pts[j * 2 + 1]) * f
      ];
    };
    const target = random(`flow-field-${seed}-accent-${i}`) < accentRatio ? paths.accent : paths.color;
    for (let b = 0; b < BUCKETS; b++) {
      const from = Math.max(tail, age - trail * (b + 1) / BUCKETS);
      const to = Math.min(head, age - trail * b / BUCKETS);
      if (to - from <= 0.01) continue;
      const [fx, fy] = at(from);
      let d = `M ${fmt(fx * unit)} ${fmt(fy * unit)}`;
      for (let k = Math.floor(from) + 1; k < to; k++) {
        d += ` L ${fmt(pts[k * 2] * unit)} ${fmt(pts[k * 2 + 1] * unit)}`;
      }
      const [tx, ty] = at(to);
      d += ` L ${fmt(tx * unit)} ${fmt(ty * unit)} `;
      target[b] += d;
    }
  }
  const sw = strokeWidth * unit / 720;
  const layers = [
    { key: "color", paint: color, list: paths.color },
    { key: "accent", paint: accent, list: paths.accent }
  ];
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { backgroundColor: background }, children: /* @__PURE__ */ jsx(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": "Flow field",
      style: { display: "block" },
      children: layers.map((layer) => /* @__PURE__ */ jsx(
        "g",
        {
          fill: "none",
          stroke: layer.paint,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          children: layer.list.map((d, b) => /* @__PURE__ */ jsx(
            "path",
            {
              d,
              strokeOpacity: 0.9 * (1 - b / BUCKETS) ** 1.4,
              strokeWidth: sw * (1 - b / BUCKETS * 0.5)
            },
            b
          ))
        },
        layer.key
      ))
    }
  ) });
}
export {
  FlowField,
  flowFieldDefaults
};
