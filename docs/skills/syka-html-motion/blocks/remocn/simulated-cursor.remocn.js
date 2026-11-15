/*
 * Simulated Cursor: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/simulated-cursor
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/simulated-cursor/index.tsx
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var DEFAULT_POINTS = [
  { x: 200, y: 150, hold: 20 },
  { x: 800, y: 360, hold: 25, click: true },
  { x: 1050, y: 560, hold: 20 }
];
function SimulatedCursor({
  points = DEFAULT_POINTS,
  color = "#ffffff",
  size = 32,
  speed = 1,
  className
}) {
  const frame = useCurrentFrame() * speed;
  const { fps, durationInFrames } = useVideoConfig();
  const travelPerLeg = 24;
  const segments = [];
  let cursor = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    const start = cursor;
    const end = start + travelPerLeg;
    const holdEnd = end + (to.hold ?? 15);
    segments.push({ start, end, holdEnd, from, to });
    cursor = holdEnd;
  }
  let x = points[0].x;
  let y = points[0].y;
  let activeClickFrame = null;
  let clickTarget = null;
  if (segments.length === 0) {
    x = points[0].x;
    y = points[0].y;
  } else if (frame < segments[0].start + (points[0].hold ?? 0)) {
    x = points[0].x;
    y = points[0].y;
  } else {
    for (const seg of segments) {
      if (frame >= seg.start && frame < seg.holdEnd) {
        if (frame < seg.end) {
          x = interpolate(frame, [seg.start, seg.end], [seg.from.x, seg.to.x], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp"
          });
          y = interpolate(frame, [seg.start, seg.end], [seg.from.y, seg.to.y], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp"
          });
        } else {
          x = seg.to.x;
          y = seg.to.y;
          if (seg.to.click) {
            activeClickFrame = frame - seg.end;
            clickTarget = seg.to;
          }
        }
        break;
      }
      if (frame >= seg.holdEnd) {
        x = seg.to.x;
        y = seg.to.y;
      }
    }
  }
  let clickScale = 1;
  let rippleRadius = 0;
  let rippleOpacity = 0;
  if (activeClickFrame !== null && clickTarget) {
    const dip = spring({
      fps,
      frame: activeClickFrame,
      config: { damping: 10, stiffness: 200, mass: 0.6 },
      durationInFrames: 14
    });
    clickScale = 1 - dip * 0.18;
    rippleRadius = interpolate(activeClickFrame, [0, 24], [4, 60], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    rippleOpacity = interpolate(activeClickFrame, [0, 24], [0.6, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
  }
  void durationInFrames;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className,
      style: {
        position: "absolute",
        inset: 0,
        overflow: "hidden"
      },
      children: [
        rippleOpacity > 0 && /* @__PURE__ */ jsx(
          "svg",
          {
            style: {
              position: "absolute",
              left: x - 80,
              top: y - 80,
              width: 160,
              height: 160,
              pointerEvents: "none"
            },
            children: /* @__PURE__ */ jsx(
              "circle",
              {
                cx: 80,
                cy: 80,
                r: rippleRadius,
                fill: "none",
                stroke: color,
                strokeWidth: 2,
                opacity: rippleOpacity
              }
            )
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              scale: `${clickScale}`,
              transformOrigin: "top left",
              zIndex: 2147483647,
              pointerEvents: "none",
              willChange: "transform, left, top"
            },
            children: /* @__PURE__ */ jsx(
              "svg",
              {
                width: size,
                height: size,
                viewBox: "0 0 24 24",
                fill: "none",
                xmlns: "http://www.w3.org/2000/svg",
                children: /* @__PURE__ */ jsx(
                  "path",
                  {
                    d: "M5 3L5 19L9.5 14.5L12.5 21L15 20L12 13.5L18.5 13.5L5 3Z",
                    fill: color,
                    stroke: "#000000",
                    strokeWidth: 1.2,
                    strokeLinejoin: "round"
                  }
                )
              }
            )
          }
        )
      ]
    }
  );
}
export {
  SimulatedCursor
};
