/*
 * Life Grid: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/life-grid
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/life-grid/index.tsx
import { useMemo } from "react";
import {
  AbsoluteFill,
  Easing,
  random,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var lifeGridDefaults = {
  cols: 48,
  density: 0.24,
  framesPerGeneration: 5,
  gap: 0.16,
  showGrid: true,
  seed: 7,
  speed: 1,
  background: "#111111",
  color: "#FFFFFF",
  accent: "#E5322D"
};
var fmt = (n) => Math.round(n * 10) / 10;
var grow = Easing.out(Easing.back(2));
var shrink = Easing.in(Easing.cubic);
var settle = Easing.inOut(Easing.cubic);
var cache = /* @__PURE__ */ new Map();
function generations(cols, rows, density, seed, count) {
  const key = `${cols}x${rows}|${density}|${seed}`;
  const known = cache.get(key);
  if (known && known.length >= count) return known;
  const list = known ?? [];
  if (list.length === 0) {
    const first = new Uint8Array(cols * rows);
    for (let i = 0; i < first.length; i++) {
      first[i] = random(`life-grid-${seed}-${i}`) < density ? 1 : 0;
    }
    list.push(first);
  }
  while (list.length < count) {
    const prev = list[list.length - 1];
    const next = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const xx = (x + dx + cols) % cols;
            const yy = (y + dy + rows) % rows;
            n += prev[yy * cols + xx];
          }
        }
        const alive = prev[y * cols + x] === 1;
        next[y * cols + x] = n === 3 || alive && n === 2 ? 1 : 0;
      }
    }
    list.push(next);
  }
  if (cache.size > 16) cache.clear();
  cache.set(key, list);
  return list;
}
function LifeGrid({
  cols = lifeGridDefaults.cols,
  density = lifeGridDefaults.density,
  framesPerGeneration = lifeGridDefaults.framesPerGeneration,
  gap = lifeGridDefaults.gap,
  showGrid = lifeGridDefaults.showGrid,
  seed = lifeGridDefaults.seed,
  speed = lifeGridDefaults.speed,
  background = lifeGridDefaults.background,
  color = lifeGridDefaults.color,
  accent = lifeGridDefaults.accent
}) {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const nx = Math.max(4, Math.round(cols));
  const ny = Math.max(4, Math.round(nx * height / width));
  const fpg = Math.max(1, framesPerGeneration);
  const total = Math.ceil(durationInFrames * Math.max(0, speed) / fpg) + 2;
  const gens = useMemo(
    () => generations(nx, ny, density, seed, total),
    [nx, ny, density, seed, total]
  );
  const cell = Math.min(width / nx, height / ny);
  const ox = (width - cell * nx) / 2;
  const oy = (height - cell * ny) / 2;
  const tile = cell * (1 - gap);
  const time = Math.max(0, frame * speed);
  const g = Math.min(gens.length - 1, Math.floor(time / fpg));
  const local = Math.min(1, (time - g * fpg) / fpg);
  const now = gens[g];
  const before = g > 0 ? gens[g - 1] : now;
  const square = (index, size) => {
    const x = ox + index % nx * cell + (cell - size) / 2;
    const y = oy + Math.floor(index / nx) * cell + (cell - size) / 2;
    const s = fmt(size);
    return `M ${fmt(x)} ${fmt(y)} h ${s} v ${s} h ${-s} Z `;
  };
  const bornSize = tile * (0.35 + 0.65 * grow(local));
  const dyingSize = tile * (1 - shrink(Math.min(1, local * 1.6)));
  let lattice = "";
  let alive = "";
  let fresh = "";
  const coreSize = tile * settle(Math.min(1, Math.max(0, (local - 0.35) / 0.65)));
  for (let i = 0; i < now.length; i++) {
    if (showGrid) lattice += square(i, tile);
    if (now[i]) {
      if (!before[i] && g > 0) {
        fresh += square(i, bornSize);
        if (coreSize > 0.5) alive += square(i, coreSize);
      } else {
        alive += square(i, tile);
      }
    } else if (before[i] && dyingSize > 0.5) {
      alive += square(i, dyingSize);
    }
  }
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: { backgroundColor: background }, children: /* @__PURE__ */ jsxs(
    "svg",
    {
      width: "100%",
      height: "100%",
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": "Game of Life grid",
      style: { display: "block" },
      children: [
        showGrid ? /* @__PURE__ */ jsx("path", { d: lattice, fill: color, fillOpacity: 0.05 }) : null,
        /* @__PURE__ */ jsx("path", { d: fresh, fill: accent }),
        /* @__PURE__ */ jsx("path", { d: alive, fill: color })
      ]
    }
  ) });
}
export {
  LifeGrid,
  lifeGridDefaults
};
