/*
 * Speed Lines: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/speed-lines
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/speed-lines/index.tsx
import { random, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var speedLinesDefaults = {
  mode: "trail",
  from: { x: -0.25, y: 0.5 },
  x: 0.5,
  y: 0.5,
  count: 12,
  weight: 2,
  spread: 96,
  duration: 14,
  bounce: 0.5,
  squash: 0.5,
  color: "#ffffff",
  seed: 1,
  delay: 0,
  speed: 1
};
var REFERENCE = 720;
var LANDING = 0.3;
var CARRY = 0.3;
var ECHO = 0.2;
var SOFTEN = 1.2;
var SETTLE = 6;
var STRETCH = Math.log(1.3);
var SQUASH = Math.log(1.25);
var STRETCH_GAIN = 7e-3;
var SQUASH_GAIN = 0.018;
var PROBE = 1e-3;
var CENTER = "translate(-50%, -50%)";
var HOLD = 24;
var SPAWN_START = 0.04;
var SPAWN_END = 0.8;
var LIFE = 0.3;
var MIN_LIFE = 3;
var DRAW = 0.4;
var ERASE = 0.35;
var SHUTTER = 1.6;
var DRIFT = 0.15;
var SETBACK = 0.35;
var SLOW = 5;
var FAST = 14;
var GOLDEN = (Math.sqrt(5) - 1) / 2;
var IMPACT = 3;
var RUSH_JITTER = 1;
var RELAX = 0.12;
var RELAX_RATE = 1.5;
var RELEASE = 8;
var RELEASE_JITTER = 1.5;
var RETRACT = 3.5;
var FOCUS_END = RELEASE + RELEASE_JITTER + RETRACT;
var ANGLE_JITTER = 0.6;
var RADIUS_JITTER = 0.6;
var MAX_COUNT = 64;
var MIN_WEIGHT = 0.5;
var MAX_WEIGHT = 12;
var MIN_SPREAD = 8;
var MAX_SPREAD = 480;
var MIN_DURATION = 4;
var MAX_DURATION = 120;
var finite = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var round = (value) => Math.round(value * 100) / 100;
var fine = (value) => Math.round(value * 1e4) / 1e4;
var fraction = (value) => value - Math.floor(value);
var modeOf = (value) => value === "focus" ? "focus" : "trail";
var travelOf = (value) => clamp(finite(value, speedLinesDefaults.duration), MIN_DURATION, MAX_DURATION);
function smoothstep(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}
function easeOut(value) {
  const t = clamp(value, 0, 1);
  return 1 - (1 - t) * (1 - t);
}
function pointOf(value, fallback) {
  return { x: finite(value?.x, fallback.x), y: finite(value?.y, fallback.y) };
}
function key(seed, index, name) {
  return random(`speed-lines-${seed}-${index}-${name}`);
}
function settingsOf(options) {
  const height = Math.max(1, finite(options.height, 720));
  const x = finite(options.x, speedLinesDefaults.x);
  const y = finite(options.y, speedLinesDefaults.y);
  const count = finite(options.count, speedLinesDefaults.count);
  const weight = finite(options.weight, speedLinesDefaults.weight);
  const spread = finite(options.spread, speedLinesDefaults.spread);
  return {
    mode: modeOf(options.mode),
    width: Math.max(1, finite(options.width, 1280)),
    height,
    fps: Math.max(1, finite(options.fps, 30)),
    unit: height / REFERENCE,
    from: pointOf(options.from, speedLinesDefaults.from),
    to: pointOf(options.to, { x, y }),
    x,
    y,
    count: Math.round(clamp(count, 1, MAX_COUNT)),
    weight: clamp(weight, MIN_WEIGHT, MAX_WEIGHT),
    spread: clamp(spread, MIN_SPREAD, MAX_SPREAD),
    duration: travelOf(options.duration),
    bounce: clamp(finite(options.bounce, speedLinesDefaults.bounce), 0, 1),
    squash: clamp(finite(options.squash, speedLinesDefaults.squash), 0, 1),
    seed: finite(options.seed, speedLinesDefaults.seed),
    delay: Math.max(0, finite(options.delay, speedLinesDefaults.delay)),
    speed: Math.max(0, finite(options.speed, speedLinesDefaults.speed))
  };
}
function directionOf(settings) {
  const { from, to, width, height } = settings;
  const dx = (to.x - from.x) * width;
  const dy = (to.y - from.y) * height;
  const distance = Math.hypot(dx, dy);
  if (distance < 1e-6) return { dx: 1, dy: 0, distance: 0 };
  return { dx: dx / distance, dy: dy / distance, distance };
}
function along(position, size, step) {
  if (step > 1e-9) return (size - position) / step;
  if (step < -1e-9) return -position / step;
  return Number.POSITIVE_INFINITY;
}
function exitDistance(cx, cy, cos, sin, width, height) {
  const inside = cx >= 0 && cx <= width && cy >= 0 && cy <= height;
  if (!inside) {
    const reachX = Math.max(Math.abs(cx), Math.abs(width - cx));
    const reachY = Math.max(Math.abs(cy), Math.abs(height - cy));
    return Math.hypot(reachX, reachY);
  }
  return Math.min(along(cx, width, cos), along(cy, height, sin));
}
function springOf(bounce) {
  const landing = LANDING + CARRY * bounce;
  const kappa = (1 + Math.sqrt(1 - landing)) / 2;
  const gain = 1 / (0.5 - kappa / 3);
  const echo = ECHO * bounce;
  const decrement = -Math.log(echo);
  const damping = echo > 0 ? decrement / Math.hypot(Math.PI, decrement) : 1;
  const natural = 1 / (1 + SOFTEN * bounce);
  const decay = damping * natural;
  return {
    kappa,
    gain,
    contact: gain * (1 - kappa),
    decay,
    ring: natural * Math.sqrt(1 - damping * damping),
    settle: Math.ceil(SETTLE / decay)
  };
}
function easeOf(time, travel, bounce) {
  if (time <= 0) return 0;
  const { kappa, gain, contact, decay, ring, settle } = springOf(bounce);
  if (time < travel) {
    const w = time / travel;
    return gain * (w * w / 2 - kappa * w * w * w / 3);
  }
  const since = time - travel;
  if (since >= settle) return 1;
  const taper = smoothstep(2 * since / settle - 1);
  const wave = ring > 1e-9 ? Math.sin(ring * since) / ring : since;
  const envelope = Math.exp(-decay * since) * (1 - taper);
  return 1 + contact / travel * wave * envelope;
}
function getSpeedLinesTimeline(options = {}) {
  const { mode, duration, bounce } = settingsOf(options);
  if (mode === "focus") return { mode, impact: IMPACT, end: FOCUS_END };
  return { mode, impact: duration, end: duration + springOf(bounce).settle };
}
var speedLinesLength = getSpeedLinesTimeline().end;
function getSpeedLinesDuration(options = {}) {
  const { delay, speed } = settingsOf(options);
  if (speed === 0) return 1;
  const { end } = getSpeedLinesTimeline(options);
  return Math.max(1, Math.ceil(delay + (end + HOLD) / speed));
}
function getSpeedLinesTime(frame, options = {}) {
  const { fps, delay, speed } = settingsOf(options);
  const elapsed = Math.max(0, finite(frame, 0) - delay);
  return elapsed * (30 / fps) * speed;
}
function getSpeedLinesEase(time, options = {}) {
  const { duration, bounce } = settingsOf(options);
  return easeOf(finite(time, 0), duration, bounce);
}
function positionAt(time, settings) {
  const { mode, from, to, width, height, duration, bounce } = settings;
  if (mode === "focus") {
    return { x: settings.x * width, y: settings.y * height, progress: 1 };
  }
  const progress = easeOf(time, duration, bounce);
  const startX = from.x * width;
  const startY = from.y * height;
  return {
    x: startX + (to.x * width - startX) * progress,
    y: startY + (to.y * height - startY) * progress,
    progress
  };
}
function getSpeedLinesPosition(time, options = {}) {
  const { x, y } = positionAt(finite(time, 0), settingsOf(options));
  return { x, y };
}
function shapeAt(time, settings) {
  const { mode, duration, bounce, squash, unit, speed } = settings;
  if (mode === "focus") return { rotation: 0, along: 1, across: 1 };
  const { dx, dy, distance } = directionOf(settings);
  const rotation = Math.atan2(dy, dx) * 180 / Math.PI;
  if (squash === 0 || distance === 0 || time <= 0) {
    return { rotation, along: 1, across: 1 };
  }
  const span = distance / unit;
  const ahead = easeOf(time + PROBE, duration, bounce);
  const behind = easeOf(time - PROBE, duration, bounce);
  const rate = Math.abs(ahead - behind) / (2 * PROBE) * span * speed;
  const landed = time > duration ? easeOf(time, duration, bounce) - 1 : 0;
  const past = Math.max(0, landed) * span;
  const stretch = STRETCH * Math.tanh(squash * STRETCH_GAIN * rate / STRETCH);
  const compression = SQUASH * Math.tanh(squash * SQUASH_GAIN * past / SQUASH);
  const strain = clamp(stretch - compression, -SQUASH, STRETCH);
  return { rotation, along: Math.exp(strain), across: Math.exp(-strain) };
}
function getSpeedLinesShape(time, options = {}) {
  return shapeAt(finite(time, 0), settingsOf(options));
}
function getSpeedLinesVelocity(frame, options = {}) {
  const settings = settingsOf(options);
  const current = finite(frame, 0);
  const now = positionAt(getSpeedLinesTime(current, options), settings);
  const before = positionAt(getSpeedLinesTime(current - 1, options), settings);
  const scale = settings.fps / 30;
  const x = (now.x - before.x) * scale;
  const y = (now.y - before.y) * scale;
  const { dx, dy } = directionOf(settings);
  return { x, y, forward: x * dx + y * dy };
}
function streakSeeds(settings) {
  const { seed, count, spread, unit } = settings;
  const band = spread * unit;
  const phase = random(`speed-lines-${seed}-lanes`);
  return Array.from({ length: count }, (_, index) => {
    const jitter = (key(seed, index, "lane") - 0.5) / (2 * count);
    const lane = fraction(phase + GOLDEN * index + jitter);
    const slot = (index + key(seed, index, "spawn")) / count;
    return {
      index,
      spawn: SPAWN_START + (SPAWN_END - SPAWN_START) * slot,
      offset: band * (lane - 0.5),
      factor: 0.5 + 0.5 * key(seed, index, "length"),
      setback: SETBACK * band * key(seed, index, "setback")
    };
  });
}
function getSpeedLinesStreaks(frame, options = {}) {
  const settings = settingsOf(options);
  if (settings.mode !== "trail") return [];
  const time = getSpeedLinesTime(frame, options);
  const { dx, dy, distance } = directionOf(settings);
  if (distance === 0 || time <= 0) return [];
  const { forward } = getSpeedLinesVelocity(frame, options);
  const { unit, duration, bounce, weight } = settings;
  const fast = smoothstep((forward - SLOW * unit) / ((FAST - SLOW) * unit));
  const gate = fast * (1 - smoothstep(time - duration));
  if (gate <= 0) return [];
  const center = positionAt(time, settings);
  const progress = time / duration;
  const life = Math.max(MIN_LIFE, LIFE * duration) / duration;
  const minimum = 0.5 * weight * unit;
  const streaks = [];
  for (const streak of streakSeeds(settings)) {
    const age = (progress - streak.spawn) / life;
    if (age <= 0 || age >= 1) continue;
    const reach = SHUTTER * streak.factor * forward * gate;
    const drawn = easeOut(age / DRAW);
    const erased = smoothstep((age - ERASE) / (1 - ERASE));
    const length = reach * (drawn - erased);
    if (length < minimum) continue;
    const spawned = easeOf(streak.spawn * duration, duration, bounce);
    const since = Math.max(0, (center.progress - spawned) * distance);
    const base = streak.setback + DRIFT * since;
    const front = base + reach * erased;
    const back = base + reach * drawn;
    const laneX = center.x - dy * streak.offset;
    const laneY = center.y + dx * streak.offset;
    streaks.push({
      index: streak.index,
      offset: streak.offset,
      reach,
      x1: round(laneX - dx * front),
      y1: round(laneY - dy * front),
      x2: round(laneX - dx * back),
      y2: round(laneY - dy * back),
      length
    });
  }
  return streaks;
}
function getSpeedLinesRadius(time, ray) {
  const { rest, outer, start = 0, release = RELEASE } = ray;
  const t = finite(time, 0);
  if (t <= start) return outer;
  if (t < IMPACT) {
    const q2 = (t - start) / (IMPACT - start);
    return outer + (rest - outer) * q2 * q2;
  }
  const settle = (at) => rest * (1 + RELAX * (1 - Math.exp(-(at - IMPACT) / RELAX_RATE)));
  if (t < release) return settle(t);
  const held = settle(release);
  const q = clamp((t - release) / RETRACT, 0, 1);
  return outer - (outer - held) * (1 - q * q);
}
function getSpeedLinesRays(frame, options = {}) {
  const settings = settingsOf(options);
  if (settings.mode !== "focus") return [];
  const time = getSpeedLinesTime(frame, options);
  if (time <= 0 || time >= FOCUS_END) return [];
  const { seed, count, spread, weight, unit, width, height } = settings;
  const cx = settings.x * width;
  const cy = settings.y * height;
  const minimum = 0.5 * weight * unit;
  const rotation = random(`speed-lines-${seed}-rotation`);
  const rays = [];
  for (let index = 0; index < count; index++) {
    const jitter = ANGLE_JITTER * (key(seed, index, "angle") - 0.5);
    const angle = 2 * Math.PI * (rotation + (index + jitter) / count);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const reach = RADIUS_JITTER * key(seed, index, "radius");
    const rest = spread * unit * (1 + reach);
    const outer = exitDistance(cx, cy, cos, sin, width, height) + weight * unit;
    const inner = getSpeedLinesRadius(time, {
      rest,
      outer,
      start: RUSH_JITTER * key(seed, index, "rush"),
      release: RELEASE + RELEASE_JITTER * key(seed, index, "release")
    });
    const length = outer - inner;
    if (length < minimum) continue;
    rays.push({
      index,
      angle,
      rest,
      inner,
      outer,
      x1: round(cx + cos * inner),
      y1: round(cy + sin * inner),
      x2: round(cx + cos * outer),
      y2: round(cy + sin * outer),
      length
    });
  }
  return rays;
}
function getSpeedLinesState(frame, options = {}) {
  const settings = settingsOf(options);
  const time = getSpeedLinesTime(frame, options);
  const point = positionAt(time, settings);
  const shape = shapeAt(time, settings);
  const rotation = round(shape.rotation);
  const scale = `scale(${fine(shape.along)}, ${fine(shape.across)})`;
  const streaks = getSpeedLinesStreaks(frame, options);
  const rays = getSpeedLinesRays(frame, options);
  const path = [...streaks, ...rays].map(({ x1, y1, x2, y2 }) => `M ${x1} ${y1} L ${x2} ${y2}`).join(" ");
  return {
    mode: settings.mode,
    width: settings.width,
    height: settings.height,
    unit: settings.unit,
    time,
    x: point.x,
    y: point.y,
    left: point.x / settings.width * 100,
    top: point.y / settings.height * 100,
    radius: settings.spread * settings.unit / 2,
    strokeWidth: settings.weight * settings.unit,
    rotation,
    along: shape.along,
    across: shape.across,
    transform: shape.along === 1 ? CENTER : `${CENTER} rotate(${rotation}deg) ${scale} rotate(${-rotation}deg)`,
    streaks,
    rays,
    path
  };
}
function SpeedLines({
  mode = speedLinesDefaults.mode,
  from = speedLinesDefaults.from,
  to,
  x = speedLinesDefaults.x,
  y = speedLinesDefaults.y,
  count = speedLinesDefaults.count,
  weight = speedLinesDefaults.weight,
  spread = speedLinesDefaults.spread,
  duration = speedLinesDefaults.duration,
  bounce = speedLinesDefaults.bounce,
  squash = speedLinesDefaults.squash,
  color = speedLinesDefaults.color,
  seed = speedLinesDefaults.seed,
  delay = speedLinesDefaults.delay,
  speed = speedLinesDefaults.speed,
  children,
  className
}) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const state = getSpeedLinesState(frame, {
    mode,
    from,
    to,
    x,
    y,
    count,
    weight,
    spread,
    duration,
    bounce,
    squash,
    seed,
    delay,
    speed,
    width,
    height,
    fps
  });
  const fallback = state.mode === "trail" && children === void 0;
  const placed = children !== void 0 && children !== null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className,
      style: { position: "absolute", inset: 0, pointerEvents: "none" },
      children: [
        /* @__PURE__ */ jsxs(
          "svg",
          {
            width: "100%",
            height: "100%",
            viewBox: `0 0 ${width} ${height}`,
            "aria-hidden": "true",
            style: { position: "absolute", inset: 0, display: "block" },
            children: [
              state.path ? /* @__PURE__ */ jsx(
                "path",
                {
                  d: state.path,
                  fill: "none",
                  stroke: color,
                  strokeWidth: state.strokeWidth,
                  strokeLinecap: "round"
                }
              ) : null,
              fallback ? /* @__PURE__ */ jsx(
                "ellipse",
                {
                  cx: state.x,
                  cy: state.y,
                  rx: state.radius * state.along,
                  ry: state.radius * state.across,
                  transform: `rotate(${state.rotation} ${state.x} ${state.y})`,
                  fill: color
                }
              ) : null
            ]
          }
        ),
        placed ? /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: `${state.left}%`,
              top: `${state.top}%`,
              width: "max-content",
              transform: state.transform,
              transformOrigin: "50% 50%"
            },
            children
          }
        ) : null
      ]
    }
  );
}
export {
  SpeedLines,
  getSpeedLinesDuration,
  getSpeedLinesEase,
  getSpeedLinesPosition,
  getSpeedLinesRadius,
  getSpeedLinesRays,
  getSpeedLinesShape,
  getSpeedLinesState,
  getSpeedLinesStreaks,
  getSpeedLinesTime,
  getSpeedLinesTimeline,
  getSpeedLinesVelocity,
  speedLinesDefaults,
  speedLinesLength
};
