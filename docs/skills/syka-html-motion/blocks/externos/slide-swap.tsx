/*
 * Bloque externo de Syka, generado por scripts/import-motion-blocks.mjs desde usemosio/blocks.
 * Cabecera original del bloque (origen y licencia), sin cambios:
 *
 * Slide Swap
 *
 * Scenes swap on one canvas, never overlapping: the old scene is shoved off under power and the next one springs in and brakes into place. Plays three scenes (A, B, C).
 *
 * Ported to an HTML + GSAP sub-composition by usemosio/blocks from:
 * https://github.com/Remocn/remocn/blob/126221ae00ba86eb40b65731b125ff398687d3b7/registry/remocn/slide-swap/index.tsx
 *
 * MIT License
 *
 * Copyright (c) 2026 Remocn
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Cambios de Syka: las tipografías de Google Fonts pasan a las incluidas en Syka (Inter), su #root
 * queda acotado por nombre y corre en una caja <html> llevada por el playhead (bloque-externo.tsx).
 */

import { BloqueExterno, type BloqueExternoProps } from "./bloque-externo";

export const SlideSwapDef = {"name":"slide-swap","duration":7,"fonts":["Inter"],"css":"[data-hf-root=\"slide-swap\"] {\r\nposition: absolute;\r\ninset: 0;\r\noverflow: hidden;\r\ncontainer-type: size;\r\nfont-family: var(--font-display, Geist, system-ui, sans-serif);\r\npointer-events: none;\r\n}\r\n[data-hf-root=\"slide-swap\"] { background: #141318; }\r\n.ssw-stage { position: absolute; inset: 0; }\r\n.ssw-panel { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }\r\n.ssw-in { display: flex; flex-direction: column; align-items: center; gap: 2.4cqmin; }\r\n.ssw-in span { font-size: 9cqmin; font-weight: 600; letter-spacing: -0.03em; line-height: 1; color: #f2f2f2; white-space: nowrap; }\r\n.ssw-bar { display: block; width: 14cqmin; height: 0.8cqmin; border-radius: 1cqmin; background: rgba(242, 242, 242, 0.55); }\r\n.ssw-pa { background: #141318; }\r\n.ssw-pb { background: linear-gradient(135deg, #3b3699 0%, #1e2a6b 55%, #0f4c75 100%); }\r\n.ssw-pc { background: linear-gradient(135deg, #7a2f5f 0%, #3a2250 55%, #1c1b3f 100%); }\r\n.ssw-panel { display: none; }","markup":"<div data-hf-root=\"slide-swap\" data-composition-id=\"slide-swap\" data-duration=\"7.0\" data-fps=\"30\">\r\n<div id=\"ssw-clip\" class=\"ssw-stage clip\" data-start=\"0\" data-duration=\"7.0\" data-track-index=\"0\">\r\n<div id=\"ssw-a\" class=\"ssw-panel ssw-pa\"><div class=\"ssw-in\"><span>Scene A</span><i class=\"ssw-bar\"></i></div></div>\r\n<div id=\"ssw-b\" class=\"ssw-panel ssw-pb\"><div class=\"ssw-in\"><span>Scene B</span><i class=\"ssw-bar\"></i></div></div>\r\n<div id=\"ssw-c\" class=\"ssw-panel ssw-pc\"><div class=\"ssw-in\"><span>Scene C</span><i class=\"ssw-bar\"></i></div></div>\r\n</div>\r\n</div>","script":"(function () {\r\n            \"use strict\";\r\n\r\nvar root = document.getElementById(\"root\");\r\nvar vars = window.__hyperframes && window.__hyperframes.getVariables ? window.__hyperframes.getVariables() : {};\r\nfunction num(v, f, min, max) { var n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : f; }\r\nfunction str(v, f) { return typeof v === \"string\" && v.trim() ? v.trim() : f; }\r\nfunction pick(v, list, f) { return list.indexOf(String(v)) >= 0 ? String(v) : f; }\r\nfunction clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }\r\nfunction lerp(a, b, t) { return a + (b - a) * t; }\r\nfunction smooth(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }\r\n// cubic-bezier easing, solved by bisection (pure function of x)\r\nfunction bez(x1, y1, x2, y2) {\r\n  return function (x) {\r\n    if (x <= 0) return 0;\r\n    if (x >= 1) return 1;\r\n    var lo = 0, hi = 1, t = x;\r\n    for (var i = 0; i < 28; i++) {\r\n      var cx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;\r\n      if (cx < x) lo = t; else hi = t;\r\n      t = (lo + hi) / 2;\r\n    }\r\n    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;\r\n  };\r\n}\r\nvar inOutEase = bez(0.42, 0, 0.58, 1);\r\nfunction inCubic(x) { return x * x * x; }\r\nfunction outCubic(x) { return 1 - Math.pow(1 - x, 3); }\r\nfunction inQuad(x) { return x * x; }\r\nfunction outQuad(x) { return 1 - (1 - x) * (1 - x); }\r\nfunction outBack(s) { return function (x) { return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }; }\r\n// interpolate(p, inputs, outputs, ease): clamped, eased per segment (like Remotion's interpolate)\r\nfunction interp(p, xs, ys, ease) {\r\n  var n = xs.length;\r\n  if (p <= xs[0]) return ys[0];\r\n  if (p >= xs[n - 1]) return ys[n - 1];\r\n  for (var i = 1; i < n; i++) {\r\n    if (p <= xs[i]) {\r\n      var t = (p - xs[i - 1]) / (xs[i] - xs[i - 1]);\r\n      if (ease) t = ease(t);\r\n      return lerp(ys[i - 1], ys[i], t);\r\n    }\r\n  }\r\n  return ys[n - 1];\r\n}\r\nfunction mulberry32(a) {\r\n  return function () {\r\n    a |= 0; a = (a + 0x6d2b79f5) | 0;\r\n    var t = Math.imul(a ^ (a >>> 15), 1 | a);\r\n    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;\r\n    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;\r\n  };\r\n}\r\n// damped spring from 0 to 1 (zero initial velocity), t in seconds\r\nfunction spring(t, damping, stiffness, mass) {\r\n  if (t <= 0) return 0;\r\n  var w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));\r\n  if (Math.abs(z - 1) < 1e-4) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);\r\n  if (z < 1) {\r\n    var wd = w0 * Math.sqrt(1 - z * z);\r\n    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));\r\n  }\r\n  var s = Math.sqrt(z * z - 1), r1 = -w0 * (z - s), r2 = -w0 * (z + s);\r\n  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);\r\n}\r\nfunction stripIds(node) {\r\n  var all = node.querySelectorAll(\"[id]\");\r\n  for (var i = 0; i < all.length; i++) all[i].removeAttribute(\"id\");\r\n  node.removeAttribute(\"id\");\r\n  return node;\r\n}\r\nfunction drive(name, duration, frame) {\r\n  var st = { p: 0 };\r\n  frame(0);\r\n  var tl = gsap.timeline({ paused: true });\r\n  tl.to(st, { p: 1, duration: duration, ease: \"none\", onUpdate: function () { frame(st.p); } }, 0);\r\n  tl.seek(0);\r\n  window.__timelines = window.__timelines || {};\r\n  window.__timelines[name] = tl;\r\n}\r\n\r\n            var D = 7.0;\r\n\r\nvar axis = pick(vars.axis, [\"x\", \"y\"], \"x\"), inDist = num(vars.in_distance, 0.28, 0, 1), outDist = num(vars.out_distance, 0.1, 0, 1);\r\nvar slideFrames = Math.round(num(vars.slide_frames, 30, 6, 60));\r\nvar SCENE = 70, OUT = 22, FADE_IN = 24, N = 3, TOTAL = SCENE * N;\r\nvar panels = [document.getElementById(\"ssw-a\"), document.getElementById(\"ssw-b\"), document.getElementById(\"ssw-c\")];\r\nvar size = axis === \"x\" ? root.clientWidth : root.clientHeight;\r\nfunction tr(v) { return axis === \"x\" ? v + \"px 0\" : \"0 \" + v + \"px\"; }\r\nfunction frame(p) {\r\n  var f = Math.min(Math.floor(p * TOTAL), TOTAL - 1), idx = Math.min(N - 1, Math.floor(f / SCENE)), local = f - idx * SCENE;\r\n  var exits = idx < N - 1, enters = idx > 0, trans = \"0 0\", op = 1;\r\n  if (exits && local >= SCENE - OUT) {\r\n    var t = Math.min((local - (SCENE - OUT)) / OUT, 1);\r\n    trans = tr(-outDist * size * Math.pow(t, 5)); op = 1 - t * t;\r\n  } else if (enters && local + 1 < slideFrames) {\r\n    var e = local + 1, sp = Math.min(1, spring(e / 30, 60, 300, 0.5)), tf = Math.min(Math.max(e / FADE_IN, 0), 1);\r\n    trans = tr(inDist * size * (1 - sp)); op = 1 - (1 - tf) * (1 - tf);\r\n  }\r\n  for (var i = 0; i < N; i++) {\r\n    panels[i].style.display = i === idx ? \"flex\" : \"none\";\r\n    if (i === idx) { panels[i].style.translate = trans; panels[i].style.opacity = op; }\r\n  }\r\n}\r\n\r\n            drive(\"slide-swap\", D, frame);\r\n          })();"};

/** Variables (props.vars): axis, in_distance, out_distance, slide_frames. */
export default function SlideSwap(props: BloqueExternoProps) {
  return <BloqueExterno def={SlideSwapDef} {...props} />;
}
