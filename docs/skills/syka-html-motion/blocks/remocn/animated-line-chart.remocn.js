/*
 * Animated Line Chart: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/animated-line-chart
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/animated-line-chart/index.tsx
import { spring, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
function AnimatedLineChart({
  data = [12, 19, 8, 15, 22, 18, 28, 25, 32],
  width = 1e3,
  height = 500,
  strokeColor = "#22c55e",
  strokeWidth = 4,
  gridColor = "#27272a",
  showDot = true,
  speed = 1,
  className
}) {
  const frame = useCurrentFrame() * speed;
  const { fps, durationInFrames } = useVideoConfig();
  const padding = 60;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((value, index) => {
    const x = padding + index / (data.length - 1) * innerWidth;
    const y = padding + innerHeight - (value - min) / range * innerHeight;
    return { x, y };
  });
  let pathLength = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    pathLength += Math.sqrt(dx * dx + dy * dy);
  }
  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  const progress = spring({
    frame,
    fps,
    durationInFrames: Math.round(durationInFrames * 0.85),
    config: { damping: 200 }
  });
  const dashOffset = pathLength * (1 - progress);
  const targetLen = pathLength * progress;
  let traveled = 0;
  let dotX = points[0].x;
  let dotY = points[0].y;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    const segLen = Math.sqrt(dx * dx + dy * dy);
    if (traveled + segLen >= targetLen) {
      const t = (targetLen - traveled) / segLen;
      dotX = points[i - 1].x + dx * t;
      dotY = points[i - 1].y + dy * t;
      break;
    }
    traveled += segLen;
    dotX = points[i].x;
    dotY = points[i].y;
  }
  const gridRows = 4;
  const gridCols = data.length - 1;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Geist, -apple-system, BlinkMacSystemFont, sans-serif"
      },
      children: /* @__PURE__ */ jsxs(
        "svg",
        {
          width,
          height,
          viewBox: `0 0 ${width} ${height}`,
          style: { overflow: "visible" },
          children: [
            Array.from({ length: gridRows + 1 }).map((_, i) => {
              const y = padding + i / gridRows * innerHeight;
              return /* @__PURE__ */ jsx(
                "line",
                {
                  x1: padding,
                  x2: padding + innerWidth,
                  y1: y,
                  y2: y,
                  stroke: gridColor,
                  strokeWidth: 1
                },
                `h-${i}`
              );
            }),
            Array.from({ length: gridCols + 1 }).map((_, i) => {
              const x = padding + i / gridCols * innerWidth;
              return /* @__PURE__ */ jsx(
                "line",
                {
                  x1: x,
                  x2: x,
                  y1: padding,
                  y2: padding + innerHeight,
                  stroke: gridColor,
                  strokeWidth: 1
                },
                `v-${i}`
              );
            }),
            /* @__PURE__ */ jsx(
              "line",
              {
                x1: padding,
                x2: padding,
                y1: padding,
                y2: padding + innerHeight,
                stroke: gridColor,
                strokeWidth: 2
              }
            ),
            /* @__PURE__ */ jsx(
              "line",
              {
                x1: padding,
                x2: padding + innerWidth,
                y1: padding + innerHeight,
                y2: padding + innerHeight,
                stroke: gridColor,
                strokeWidth: 2
              }
            ),
            /* @__PURE__ */ jsx(
              "path",
              {
                d,
                fill: "none",
                stroke: strokeColor,
                strokeWidth,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                strokeDasharray: pathLength,
                strokeDashoffset: dashOffset,
                style: {
                  filter: `drop-shadow(0 0 12px ${strokeColor}55)`
                }
              }
            ),
            showDot && progress > 0 && progress < 1 && /* @__PURE__ */ jsx(
              "circle",
              {
                cx: dotX,
                cy: dotY,
                r: strokeWidth * 2,
                fill: strokeColor,
                style: {
                  filter: `drop-shadow(0 0 8px ${strokeColor})`
                }
              }
            )
          ]
        }
      )
    }
  );
}
export {
  AnimatedLineChart
};
