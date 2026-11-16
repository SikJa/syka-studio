/*
 * Timeline: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-timeline
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-timeline/index.tsx
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var LINE_HEIGHT = 1.3;
var GAP_EM = 0.32;
var LIGHT_MS = 80;
var EDGE_FADE = "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)";
var LEGIBILITY_SHADOW = "0 2px 3px rgba(0, 0, 0, 0.5), 0 4px 16px rgba(0, 0, 0, 0.35)";
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function getTimelineWords(captions) {
  const words = [];
  for (const caption of captions) {
    if (caption.text.trim() === "") continue;
    const last = words[words.length - 1];
    if (last && !/^\s/.test(caption.text)) {
      last.text += caption.text;
      last.endMs = caption.endMs;
    } else {
      words.push({
        id: words.length,
        text: caption.text.trim(),
        startMs: caption.startMs,
        endMs: caption.endMs
      });
    }
  }
  return words;
}
function layoutTimeline(words, widths, pxPerSecond, gap) {
  const xs = [];
  words.forEach((word, i) => {
    const ideal = word.startMs / 1e3 * pxPerSecond;
    xs.push(i === 0 ? ideal : Math.max(ideal, xs[i - 1] + widths[i - 1] + gap));
  });
  return xs;
}
function timelineOffset(words, xs, timeMs, pxPerSecond) {
  if (words.length === 0) return timeMs / 1e3 * pxPerSecond;
  let i = -1;
  while (i + 1 < words.length && words[i + 1].startMs <= timeMs) i++;
  if (i === -1) {
    return xs[0] - (words[0].startMs - timeMs) / 1e3 * pxPerSecond;
  }
  const next = words[i + 1];
  if (!next) {
    return xs[i] + (timeMs - words[i].startMs) / 1e3 * pxPerSecond;
  }
  const span = next.startMs - words[i].startMs;
  const t = span > 0 ? (timeMs - words[i].startMs) / span : 1;
  return xs[i] + (xs[i + 1] - xs[i]) * t;
}
function sameWidths(a, b) {
  return a.length === b.length && a.every((w, i) => w === b[i]);
}
function CaptionTimeline({
  captions,
  fontSize = 64,
  fontWeight = 800,
  color = "#ffffff",
  width = 1100,
  pxPerSecond = 260,
  playheadPosition = 0.35,
  playheadColor = "#facc15",
  upcomingOpacity = 0.4,
  shadow = true,
  className
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeMs = frame / fps * 1e3;
  const words = useMemo(() => getTimelineWords(captions), [captions]);
  const elements = useRef([]);
  const [widths, setWidths] = useState([]);
  useLayoutEffect(() => {
    const measured = words.map((_, i) => elements.current[i]?.offsetWidth ?? 0);
    setWidths((prev) => sameWidths(prev, measured) ? prev : measured);
  });
  const gap = fontSize * GAP_EM;
  const resolved = widths.length === words.length ? widths : words.map((word) => word.text.length * fontSize * 0.55);
  const xs = layoutTimeline(words, resolved, pxPerSecond, gap);
  const playheadX = width * playheadPosition;
  const offset = timelineOffset(words, xs, timeMs, pxPerSecond);
  const thickness = Math.max(2, Math.round(fontSize * 0.04));
  if (words.length === 0) return null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className,
      style: {
        position: "relative",
        width,
        height: `${LINE_HEIGHT}em`,
        fontSize,
        fontWeight,
        color,
        lineHeight: LINE_HEIGHT
      },
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              maskImage: EDGE_FADE,
              WebkitMaskImage: EDGE_FADE
            },
            children: /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  position: "absolute",
                  inset: 0,
                  transform: `translateX(${playheadX - offset}px)`
                },
                children: words.map((word, i) => /* @__PURE__ */ jsx(
                  "span",
                  {
                    ref: (el) => {
                      elements.current[i] = el;
                    },
                    style: {
                      position: "absolute",
                      left: xs[i],
                      top: 0,
                      whiteSpace: "nowrap",
                      opacity: interpolate(
                        timeMs - word.startMs,
                        [-LIGHT_MS, 0],
                        [upcomingOpacity, 1],
                        clamp
                      ),
                      textShadow: shadow ? LEGIBILITY_SHADOW : void 0
                    },
                    children: word.text
                  },
                  word.id
                ))
              }
            )
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            "aria-hidden": true,
            style: {
              position: "absolute",
              top: "8%",
              bottom: "8%",
              left: playheadX - thickness / 2,
              width: thickness,
              borderRadius: thickness,
              background: playheadColor
            }
          }
        )
      ]
    }
  );
}
export {
  CaptionTimeline,
  getTimelineWords,
  layoutTimeline,
  timelineOffset
};
