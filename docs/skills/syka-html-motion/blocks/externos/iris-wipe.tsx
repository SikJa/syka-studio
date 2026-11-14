/*
 * Bloque externo de Syka, generado por scripts/import-motion-blocks.mjs desde usemosio/blocks.
 * Cabecera original del bloque (origen y licencia), sin cambios:
 *
 * Iris Wipe
 *
 * A classic iris: the outgoing scene closes to a small dot on a solid color, then the incoming scene opens from the same point.
 *
 * Ported to an HTML + GSAP sub-composition by usemosio/blocks from:
 * https://github.com/Remocn/remocn/blob/126221ae00ba86eb40b65731b125ff398687d3b7/registry/remocn/iris-wipe/index.tsx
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

export const IrisWipeDef = {"name":"iris-wipe","duration":1.2,"fonts":["Inter"],"css":"[data-hf-root=\"iris-wipe\"] {\r\nposition: absolute;\r\ninset: 0;\r\noverflow: hidden;\r\ncontainer-type: size;\r\nfont-family: var(--font-display, Geist, system-ui, sans-serif);\r\npointer-events: none;\r\n}\r\n[data-hf-root=\"iris-wipe\"] { background: #141318; }\r\n.irw-stage { position: absolute; inset: 0; }\r\n.irw-panel { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; }\r\n.irw-in { display: flex; flex-direction: column; align-items: center; gap: 2.4cqmin; }\r\n.irw-in span { font-size: 9cqmin; font-weight: 600; letter-spacing: -0.03em; line-height: 1; color: #f2f2f2; white-space: nowrap; }\r\n.irw-bar { display: block; width: 14cqmin; height: 0.8cqmin; border-radius: 1cqmin; background: rgba(242, 242, 242, 0.55); }\r\n.irw-pa { background: #141318; }\r\n.irw-pb { background: linear-gradient(135deg, #3b3699 0%, #1e2a6b 55%, #0f4c75 100%); }\r\n.irw-pc { background: linear-gradient(135deg, #7a2f5f 0%, #3a2250 55%, #1c1b3f 100%); }\r\n.irw-fill { position: absolute; inset: 0; }\r\n.irw-pa { z-index: 1; } .irw-pb { z-index: 2; }","markup":"<div data-hf-root=\"iris-wipe\" data-composition-id=\"iris-wipe\" data-duration=\"1.2\" data-fps=\"30\">\r\n<div id=\"irw-clip\" class=\"irw-stage clip\" data-start=\"0\" data-duration=\"1.2\" data-track-index=\"0\">\r\n<div id=\"irw-fill\" class=\"irw-fill\"></div>\r\n<div id=\"irw-a\" class=\"irw-panel irw-pa\"><div class=\"irw-in\"><span>Scene A</span><i class=\"irw-bar\"></i></div></div>\r\n<div id=\"irw-b\" class=\"irw-panel irw-pb\"><div class=\"irw-in\"><span>Scene B</span><i class=\"irw-bar\"></i></div></div>\r\n</div>\r\n</div>","script":"(function () {\r\n            \"use strict\";\r\n\r\nvar root = document.getElementById(\"root\");\r\nvar vars = window.__hyperframes && window.__hyperframes.getVariables ? window.__hyperframes.getVariables() : {};\r\nfunction num(v, f, min, max) { var n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : f; }\r\nfunction str(v, f) { return typeof v === \"string\" && v.trim() ? v.trim() : f; }\r\nfunction pick(v, list, f) { return list.indexOf(String(v)) >= 0 ? String(v) : f; }\r\nfunction clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }\r\nfunction lerp(a, b, t) { return a + (b - a) * t; }\r\nfunction smooth(a, b, x) { var t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }\r\n// cubic-bezier easing, solved by bisection (pure function of x)\r\nfunction bez(x1, y1, x2, y2) {\r\n  return function (x) {\r\n    if (x <= 0) return 0;\r\n    if (x >= 1) return 1;\r\n    var lo = 0, hi = 1, t = x;\r\n    for (var i = 0; i < 28; i++) {\r\n      var cx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;\r\n      if (cx < x) lo = t; else hi = t;\r\n      t = (lo + hi) / 2;\r\n    }\r\n    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;\r\n  };\r\n}\r\nvar inOutEase = bez(0.42, 0, 0.58, 1);\r\nfunction inCubic(x) { return x * x * x; }\r\nfunction outCubic(x) { return 1 - Math.pow(1 - x, 3); }\r\nfunction inQuad(x) { return x * x; }\r\nfunction outQuad(x) { return 1 - (1 - x) * (1 - x); }\r\nfunction outBack(s) { return function (x) { return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }; }\r\n// interpolate(p, inputs, outputs, ease): clamped, eased per segment (like Remotion's interpolate)\r\nfunction interp(p, xs, ys, ease) {\r\n  var n = xs.length;\r\n  if (p <= xs[0]) return ys[0];\r\n  if (p >= xs[n - 1]) return ys[n - 1];\r\n  for (var i = 1; i < n; i++) {\r\n    if (p <= xs[i]) {\r\n      var t = (p - xs[i - 1]) / (xs[i] - xs[i - 1]);\r\n      if (ease) t = ease(t);\r\n      return lerp(ys[i - 1], ys[i], t);\r\n    }\r\n  }\r\n  return ys[n - 1];\r\n}\r\nfunction mulberry32(a) {\r\n  return function () {\r\n    a |= 0; a = (a + 0x6d2b79f5) | 0;\r\n    var t = Math.imul(a ^ (a >>> 15), 1 | a);\r\n    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;\r\n    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;\r\n  };\r\n}\r\n// damped spring from 0 to 1 (zero initial velocity), t in seconds\r\nfunction spring(t, damping, stiffness, mass) {\r\n  if (t <= 0) return 0;\r\n  var w0 = Math.sqrt(stiffness / mass), z = damping / (2 * Math.sqrt(stiffness * mass));\r\n  if (Math.abs(z - 1) < 1e-4) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);\r\n  if (z < 1) {\r\n    var wd = w0 * Math.sqrt(1 - z * z);\r\n    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));\r\n  }\r\n  var s = Math.sqrt(z * z - 1), r1 = -w0 * (z - s), r2 = -w0 * (z + s);\r\n  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);\r\n}\r\nfunction stripIds(node) {\r\n  var all = node.querySelectorAll(\"[id]\");\r\n  for (var i = 0; i < all.length; i++) all[i].removeAttribute(\"id\");\r\n  node.removeAttribute(\"id\");\r\n  return node;\r\n}\r\nfunction drive(name, duration, frame) {\r\n  var st = { p: 0 };\r\n  frame(0);\r\n  var tl = gsap.timeline({ paused: true });\r\n  tl.to(st, { p: 1, duration: duration, ease: \"none\", onUpdate: function () { frame(st.p); } }, 0);\r\n  tl.seek(0);\r\n  window.__timelines = window.__timelines || {};\r\n  window.__timelines[name] = tl;\r\n}\r\n\r\n            var D = 1.2;\r\n\r\nvar color = str(vars.color, \"#000000\"), cx = num(vars.center_x, 0.5, 0, 1), cy = num(vars.center_y, 0.5, 0, 1), hold = num(vars.hold_radius, 12, 0, 50);\r\nvar A = document.getElementById(\"irw-a\"), B = document.getElementById(\"irw-b\");\r\ndocument.getElementById(\"irw-fill\").style.background = color;\r\nvar at = cx * 100 + \"% \" + cy * 100 + \"%\", COVER = 150, CUT = 0.5;\r\nvar openEase = bez(0.45, 0, 0.75, 0.6);\r\nfunction closing(u) { return hold * (1 - Math.pow(u, 3)) + (COVER - hold) * Math.pow(1 - u, 5); }\r\nfunction frame(p) {\r\n  A.style.clipPath = \"circle(\" + closing(Math.min(1, p / CUT)) + \"% at \" + at + \")\";\r\n  B.style.clipPath = \"circle(\" + interp(p, [CUT, 1], [0, COVER], openEase) + \"% at \" + at + \")\";\r\n}\r\n\r\n            drive(\"iris-wipe\", D, frame);\r\n          })();"};

/** Variables (props.vars): color, center_x, center_y, hold_radius. */
export default function IrisWipe(props: BloqueExternoProps) {
  return <BloqueExterno def={IrisWipeDef} {...props} />;
}
