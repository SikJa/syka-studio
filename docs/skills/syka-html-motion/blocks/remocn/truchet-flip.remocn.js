/*
 * Truchet Flip: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/truchet-flip
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/truchet-flip/index.tsx
import { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { jsx } from "react/jsx-runtime";
var truchetFlipDefaults = {
  tiles: 10,
  weight: 0.2,
  passes: 2,
  waveMode: "radial",
  resolve: "rings",
  variant: "stroke",
  color: "#ffffff",
  seed: 1,
  speed: 1,
  loop: false
};
var LEAD = 6;
var SPREAD = 30;
var SNAP = 12;
var SNAP_SETTLE = 8;
var SNAP_RISE = 4;
var SNAP_DAMPING = 0.65;
var GAP = 24;
var RESOLVE_GAP = 30;
var HOLD = 18;
var LOOP_HOLD = 24;
var MAX_PASSES = 4;
var MIN_TILES = 4;
var MAX_TILES = 24;
var MIN_WEIGHT = 0.04;
var MAX_WEIGHT = 0.34;
var SILHOUETTE = 0.38;
var OVERLAP = 0.75;
var SNAP_FREQUENCY = (Math.PI - Math.acos(SNAP_DAMPING)) / SNAP_RISE;
var SNAP_RATIO = SNAP_DAMPING / Math.sqrt(1 - SNAP_DAMPING ** 2);
var finite = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var round = (value) => Math.round(value * 1e3) / 1e3;
var isOdd = (value) => Math.abs(value % 2) === 1;
var turn = (wave) => wave % 2 === 0 ? 1 : -1;
var rateOf = (speed) => Math.max(0, finite(speed, truchetFlipDefaults.speed));
var waveOf = (value) => value === "diagonal" || value === "random" ? value : "radial";
var resolveOf = (value) => value === "field" || value === "silhouette" ? value : "rings";
var variantOf = (value) => value === "filled" ? value : "stroke";
function smoothstep(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}
function mazeKey(seed, col, row) {
  return random(`truchet-flip-${seed}-${col}-${row}`);
}
function waveKey(seed, col, row) {
  return random(`truchet-flip-${seed}-wave-${col}-${row}`);
}
function getTruchetFlipSnap(frames) {
  if (Number.isNaN(frames) || frames <= 0) return 0;
  if (frames >= SNAP) return 1;
  const phase = SNAP_FREQUENCY * frames;
  const decay = Math.exp(-SNAP_RATIO * phase);
  const ring = decay * (Math.cos(phase) + SNAP_RATIO * Math.sin(phase));
  const settle = smoothstep((frames - SNAP_SETTLE) / (SNAP - SNAP_SETTLE));
  return 1 - ring * (1 - settle);
}
function getTruchetFlipTimeline(options = {}) {
  const requested = finite(options.passes, truchetFlipDefaults.passes);
  const passes = Math.round(clamp(requested, 0, MAX_PASSES));
  const starts = Array.from({ length: passes }, (_, i) => LEAD + i * GAP);
  const lastPass = LEAD + Math.max(0, passes - 1) * GAP;
  const resolveStart = passes === 0 ? LEAD : lastPass + RESOLVE_GAP;
  const settled = resolveStart + SPREAD + SNAP;
  const returnStart = settled + LOOP_HOLD;
  const loop = options.loop === true;
  const duration = loop ? returnStart + SPREAD + SNAP : settled + HOLD;
  return {
    passes,
    starts,
    resolveStart,
    settled,
    returnStart,
    loop,
    duration
  };
}
var truchetFlipLength = getTruchetFlipTimeline().settled;
function getTruchetFlipDuration(options = {}) {
  const rate = rateOf(options.speed);
  const { duration } = getTruchetFlipTimeline(options);
  return rate === 0 ? 1 : Math.max(1, Math.ceil(duration / rate));
}
function getTruchetFlipTime(frame, options = {}) {
  const scale = 30 / Math.max(1, finite(options.fps, 30));
  const time = Math.max(0, finite(frame, 0)) * scale * rateOf(options.speed);
  const { duration, loop } = getTruchetFlipTimeline(options);
  return loop ? time % duration : time;
}
function getTruchetFlipTarget(resolve, col, row, tiles = truchetFlipDefaults.tiles) {
  if (resolve === "field") return 0;
  if (resolve === "silhouette") {
    const inside = Math.hypot(col + 0.5, row + 0.5) < tiles * SILHOUETTE;
    return inside && isOdd(col + row) ? 1 : 0;
  }
  const left = col < 0;
  const above = row < 0;
  return left === above ? 0 : 1;
}
function getTruchetFlipGrid(options = {}) {
  const width = Math.max(1, finite(options.width, 1280));
  const height = Math.max(1, finite(options.height, 720));
  const requested = finite(options.tiles, truchetFlipDefaults.tiles);
  const count = Math.round(clamp(requested, MIN_TILES, MAX_TILES));
  const size = Math.min(width, height) / count;
  const halfCols = Math.ceil(width / 2 / size - 1e-6);
  const halfRows = Math.ceil(height / 2 / size - 1e-6);
  const seed = finite(options.seed, truchetFlipDefaults.seed);
  const mode = waveOf(options.waveMode);
  const resolve = resolveOf(options.resolve);
  const cells = [];
  for (let row = -halfRows; row < halfRows; row++) {
    for (let col = -halfCols; col < halfCols; col++) cells.push({ col, row });
  }
  const ranks = [];
  if (mode === "random") {
    const keys = cells.map(({ col, row }) => waveKey(seed, col, row));
    const order = keys.map((_, index) => index);
    order.sort((a, b) => keys[a] - keys[b]);
    for (const [position, index] of order.entries()) ranks[index] = position;
  }
  const shift = halfCols + halfRows;
  const diagonals = 2 * (shift - 1);
  const nearest = Math.hypot(0.5, 0.5);
  const farthest = Math.hypot(halfCols - 0.5, halfRows - 0.5);
  const delayOf = (col, row, index) => {
    if (mode === "random") {
      return SPREAD * ranks[index] / (cells.length - 1);
    }
    if (mode === "diagonal") {
      return SPREAD * (col + row + shift) / diagonals;
    }
    const distance = Math.hypot(col + 0.5, row + 0.5) - nearest;
    return SPREAD * distance / Math.max(1e-6, farthest - nearest);
  };
  const tiles = cells.map(({ col, row }, index) => ({
    col,
    row,
    x: round(width / 2 + (col + 0.5) * size),
    y: round(height / 2 + (row + 0.5) * size),
    alternate: isOdd(col + row),
    initial: mazeKey(seed, col, row) < 0.5 ? 0 : 1,
    target: getTruchetFlipTarget(resolve, col, row, count),
    delay: round(clamp(delayOf(col, row, index), 0, SPREAD))
  }));
  return {
    width,
    height,
    count,
    size,
    unit: Math.min(width, height) / 720,
    tiles
  };
}
function getTruchetFlipAngle(tile, time, timeline) {
  let turns = 0;
  for (const [wave, start] of timeline.starts.entries()) {
    turns += turn(wave) * getTruchetFlipSnap(time - start - tile.delay);
  }
  const reached = (tile.initial + timeline.passes) % 2;
  if (reached !== tile.target) {
    const since = time - timeline.resolveStart - tile.delay;
    turns += turn(timeline.passes) * getTruchetFlipSnap(since);
  }
  if (timeline.loop && tile.target !== tile.initial) {
    const since = time - timeline.returnStart - tile.delay;
    turns += turn(timeline.passes + 1) * getTruchetFlipSnap(since);
  }
  return (tile.initial + turns) * 90;
}
function getTruchetFlipTilePath(size, variant = "stroke", overlap = OVERLAP) {
  const half = Math.max(0, finite(size, 0)) / 2;
  const pad = clamp(finite(overlap, OVERLAP), 0, half / 4);
  const radius = `${round(half)} ${round(half)}`;
  const point = (x, y) => `${round(x)} ${round(y)}`;
  if (variant === "filled") {
    const reach = Math.sqrt(half * half - pad * pad);
    const sector = (cx, cy, side) => {
      const corner = point(cx - side * pad, cy - side * pad);
      const start = point(cx + side * reach, cy - side * pad);
      const end = point(cx - side * pad, cy + side * reach);
      return `M ${corner} L ${start} A ${radius} 0 0 1 ${end} Z`;
    };
    return `${sector(-half, -half, 1)} ${sector(half, half, -1)}`;
  }
  const bend = half > 0 ? pad / half : 0;
  const cos = half * Math.cos(bend);
  const sin = half * Math.sin(bend);
  const arc = (cx, cy, side) => {
    const start = point(cx + side * cos, cy - side * sin);
    const end = point(cx - side * sin, cy + side * cos);
    return `M ${start} A ${radius} 0 0 1 ${end}`;
  };
  return `${arc(-half, -half, 1)} ${arc(half, half, -1)}`;
}
function getTruchetFlipState(frame, options = {}, grid = getTruchetFlipGrid(options)) {
  const timeline = getTruchetFlipTimeline(options);
  const time = getTruchetFlipTime(frame, options);
  const variant = variantOf(options.variant);
  const requested = finite(options.weight, truchetFlipDefaults.weight);
  const weight = clamp(requested, MIN_WEIGHT, MAX_WEIGHT);
  return {
    ...grid,
    time,
    timeline,
    variant,
    strokeWidth: round(grid.size * weight),
    path: getTruchetFlipTilePath(grid.size, variant, OVERLAP * grid.unit),
    tiles: grid.tiles.map((tile) => {
      const angle = getTruchetFlipAngle(tile, time, timeline);
      const rotation = round(angle);
      const transform = `translate(${tile.x} ${tile.y}) rotate(${rotation})`;
      return { ...tile, angle, transform };
    })
  };
}
function TruchetFlip({
  tiles = truchetFlipDefaults.tiles,
  weight = truchetFlipDefaults.weight,
  passes = truchetFlipDefaults.passes,
  waveMode = truchetFlipDefaults.waveMode,
  resolve = truchetFlipDefaults.resolve,
  variant = truchetFlipDefaults.variant,
  color = truchetFlipDefaults.color,
  secondaryColor,
  seed = truchetFlipDefaults.seed,
  speed = truchetFlipDefaults.speed,
  loop = truchetFlipDefaults.loop,
  className
}) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const grid = useMemo(() => {
    const layout = { width, height, tiles, seed, waveMode, resolve };
    return getTruchetFlipGrid(layout);
  }, [width, height, tiles, seed, waveMode, resolve]);
  const motion = { fps, weight, passes, variant, speed, loop };
  const state = getTruchetFlipState(frame, motion, grid);
  const filled = state.variant === "filled";
  const primary = state.tiles.filter((tile) => !tile.alternate);
  const alternate = state.tiles.filter((tile) => tile.alternate);
  const layers = [
    { key: "primary", paint: color, tiles: primary },
    { key: "alternate", paint: secondaryColor ?? color, tiles: alternate }
  ];
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: { position: "absolute", inset: 0, overflow: "hidden" },
      children: /* @__PURE__ */ jsx(
        "svg",
        {
          width: "100%",
          height: "100%",
          viewBox: `0 0 ${width} ${height}`,
          role: "img",
          "aria-label": "Truchet tile pattern",
          style: { display: "block" },
          children: layers.map((layer) => /* @__PURE__ */ jsx(
            "g",
            {
              fill: filled ? layer.paint : "none",
              stroke: filled ? "none" : layer.paint,
              strokeWidth: filled ? void 0 : state.strokeWidth,
              children: layer.tiles.map((tile) => /* @__PURE__ */ jsx(
                "path",
                {
                  d: state.path,
                  transform: tile.transform
                },
                `${tile.col}:${tile.row}`
              ))
            },
            layer.key
          ))
        }
      )
    }
  );
}
export {
  TruchetFlip,
  getTruchetFlipAngle,
  getTruchetFlipDuration,
  getTruchetFlipGrid,
  getTruchetFlipSnap,
  getTruchetFlipState,
  getTruchetFlipTarget,
  getTruchetFlipTilePath,
  getTruchetFlipTime,
  getTruchetFlipTimeline,
  truchetFlipDefaults,
  truchetFlipLength
};
