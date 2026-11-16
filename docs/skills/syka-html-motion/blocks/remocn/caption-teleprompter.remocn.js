/*
 * Teleprompter: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-teleprompter
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-teleprompter/index.tsx
import { Fragment, useMemo as useMemo2 } from "react";
import { Easing, interpolate, useCurrentFrame as useCurrentFrame2, useVideoConfig as useVideoConfig2 } from "./isla/cuadros";

// ../references/remocn-deps/node_modules/@remotion/captions/dist/esm/index.mjs
var createTikTokStyleCaptions = ({
  captions,
  combineTokensWithinMilliseconds,
  breakOnSilenceAfterMilliseconds
}) => {
  const tikTokStyleCaptions = [];
  let currentText = "";
  let currentTokens = [];
  let currentFrom = 0;
  let currentTo = 0;
  const add = () => {
    const text = currentText.endsWith(`
`) ? currentText.slice(0, -1) : currentText;
    tikTokStyleCaptions.push({
      text: text.trimStart(),
      startMs: currentFrom,
      tokens: currentTokens,
      durationMs: Infinity
    });
    if (tikTokStyleCaptions.length > 1) {
      tikTokStyleCaptions[tikTokStyleCaptions.length - 2].durationMs = currentFrom - tikTokStyleCaptions[tikTokStyleCaptions.length - 2].startMs;
    }
  };
  captions.forEach((item, index) => {
    const { text } = item;
    const exceedsDuration = currentTo - currentFrom > combineTokensWithinMilliseconds;
    const shouldBreakOnSilence = breakOnSilenceAfterMilliseconds !== void 0 && currentText !== "" && item.startMs - currentTo >= breakOnSilenceAfterMilliseconds;
    if (text.startsWith(" ") && (exceedsDuration || shouldBreakOnSilence)) {
      if (currentText !== "") {
        add();
      }
      currentText = text.trimStart();
      currentTokens = [
        {
          text: text.trimStart(),
          fromMs: item.startMs,
          toMs: item.endMs,
          ...item.pageBreakAfter ? { pageBreakAfter: true } : {}
        }
      ].filter((t) => t.text !== "");
      currentFrom = item.startMs;
      currentTo = item.endMs;
    } else {
      if (currentText === "") {
        currentFrom = item.startMs;
      }
      const textToAppend = text;
      currentText += textToAppend;
      currentText = currentText.trimStart();
      if (text.trim() !== "") {
        currentTokens.push({
          text: currentTokens.length === 0 ? currentText.trimStart() : textToAppend,
          fromMs: item.startMs,
          toMs: item.endMs,
          ...item.pageBreakAfter ? { pageBreakAfter: true } : {}
        });
      }
      currentTo = item.endMs;
    }
    if (item.pageBreakAfter && currentText !== "") {
      add();
      currentText = "";
      currentTokens = [];
    }
    if (index === captions.length - 1 && currentText !== "") {
      add();
      tikTokStyleCaptions[tikTokStyleCaptions.length - 1].durationMs = currentTo - tikTokStyleCaptions[tikTokStyleCaptions.length - 1].startMs;
    }
  });
  const lastPage = tikTokStyleCaptions[tikTokStyleCaptions.length - 1];
  if (lastPage && lastPage.durationMs === Infinity) {
    lastPage.durationMs = currentTo - lastPage.startMs;
  }
  return { pages: tikTokStyleCaptions };
};

// ../references/remocn/registry/remocn/caption-core/index.ts
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useCurrentFrame, useVideoConfig } from "./isla/cuadros";
var DEFAULT_HOLD_MS = 600;
var MIN_SILENCE_BREAK_MS = 300;
var SENTENCE_END = /[.!?…]["')\]]*$/;
function markPageBreaks(captions) {
  return captions.map((caption, i) => {
    if (caption.pageBreakAfter !== void 0) return caption;
    const next = captions[i + 1];
    const speakerChanges = next !== void 0 && next.speaker !== caption.speaker;
    return speakerChanges || SENTENCE_END.test(caption.text.trim()) ? { ...caption, pageBreakAfter: true } : caption;
  });
}
function buildCaptionPages(captions, {
  combineTokensWithinMilliseconds,
  holdMs = DEFAULT_HOLD_MS
}) {
  if (captions.length === 0) return [];
  const { pages } = createTikTokStyleCaptions({
    captions: markPageBreaks(captions),
    combineTokensWithinMilliseconds,
    breakOnSilenceAfterMilliseconds: Math.max(holdMs, MIN_SILENCE_BREAK_MS)
  });
  const speakers = /* @__PURE__ */ new Map();
  for (const caption of captions) {
    if (!speakers.has(caption.startMs)) {
      speakers.set(caption.startMs, caption.speaker);
    }
  }
  const spoken = pages.filter((page) => page.tokens.length > 0);
  return spoken.map((page, index) => {
    const last = page.tokens[page.tokens.length - 1];
    const speechEndMs = last ? last.toMs : page.startMs;
    const heldUntil = speechEndMs + Math.max(0, holdMs);
    const next = spoken[index + 1];
    const endsInSilence = !next || next.startMs > heldUntil;
    const endMs = endsInSilence ? heldUntil : Math.max(page.startMs, next.startMs);
    return {
      page,
      index,
      speaker: speakers.get(page.tokens[0].fromMs),
      startMs: page.startMs,
      speechEndMs,
      endMs,
      endsInSilence
    };
  });
}
function sameRects(a, b) {
  return a.length === b.length && a.every(
    (r, i) => r.left === b[i].left && r.top === b[i].top && r.width === b[i].width && r.height === b[i].height
  );
}
function useCaptionWordRects(pageIndex, count) {
  const elements = useRef([]);
  const [measured, setMeasured] = useState(null);
  useLayoutEffect(() => {
    if (pageIndex === -1) return;
    const rects = elements.current.slice(0, count).map(
      (el) => el ? {
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight
      } : { left: 0, top: 0, width: 0, height: 0 }
    );
    setMeasured(
      (prev) => prev && prev.pageIndex === pageIndex && sameRects(prev.rects, rects) ? prev : { pageIndex, rects }
    );
  });
  return {
    wordRef: (index) => (el) => {
      elements.current[index] = el;
    },
    rects: measured && measured.pageIndex === pageIndex ? measured.rects : null
  };
}

// ../references/remocn/registry/remocn/caption-teleprompter/index.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var LINE_HEIGHT = 1.3;
var LINE_GAP_EM = 0.2;
var SCROLL_MS = 320;
var LIGHT_MS = 80;
var EDGE_FADE_LINES = 0.66;
function edgeFade(visibleLines) {
  const fadeLines = Math.min(
    EDGE_FADE_LINES,
    Math.max(0, visibleLines - 1) / 3
  );
  if (fadeLines <= 0) return void 0;
  const pct = fadeLines / visibleLines * 100;
  return `linear-gradient(to bottom, transparent, #000 ${pct}%, #000 ${100 - pct}%, transparent)`;
}
var LEGIBILITY_SHADOW = "0 2px 3px rgba(0, 0, 0, 0.5), 0 4px 16px rgba(0, 0, 0, 0.35)";
var scrollEasing = Easing.bezier(0.45, 0, 0.2, 1);
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function lineWords(page) {
  const words = [];
  page.tokens.forEach((token, i) => {
    const last = words[words.length - 1];
    if (last && !/^\s/.test(token.text)) {
      last.text += token.text;
    } else {
      words.push({ key: i, text: token.text.trim(), fromMs: token.fromMs });
    }
  });
  return words;
}
function CaptionTeleprompter({
  captions,
  combineTokensWithinMilliseconds = 1500,
  holdMs = DEFAULT_HOLD_MS,
  fontSize = 64,
  fontWeight = 800,
  color = "#ffffff",
  visibleLines = 3,
  pastOpacity = 0.35,
  futureOpacity = 0.35,
  upcomingOpacity = 0.55,
  shadow = true,
  className
}) {
  const frame = useCurrentFrame2();
  const { fps } = useVideoConfig2();
  const timeMs = frame / fps * 1e3;
  const lines = useMemo2(
    () => buildCaptionPages(captions, {
      combineTokensWithinMilliseconds,
      holdMs
    }).map((line) => ({ ...line, words: lineWords(line.page) })),
    [captions, combineTokensWithinMilliseconds, holdMs]
  );
  const { wordRef: lineRef, rects } = useCaptionWordRects(0, lines.length);
  const step = (LINE_HEIGHT + LINE_GAP_EM) * fontSize;
  const windowHeight = visibleLines * step;
  const center = (i) => {
    const rect = rects?.[i];
    return rect ? rect.top + rect.height / 2 : i * step + LINE_HEIGHT * fontSize / 2;
  };
  const scrollMsAt = (i) => {
    const before = i > 0 ? lines[i].startMs - lines[i - 1].startMs : Number.POSITIVE_INFINITY;
    const after = i < lines.length - 1 ? lines[i + 1].startMs - lines[i].startMs : Number.POSITIVE_INFINITY;
    return Math.max(1, Math.min(SCROLL_MS, before, after));
  };
  let k = -1;
  lines.forEach((line, i) => {
    if (line.startMs - scrollMsAt(i) / 2 <= timeMs) k = i;
  });
  const scrollMs = k > 0 ? scrollMsAt(k) : SCROLL_MS;
  const progress = k <= 0 ? 1 : interpolate(
    timeMs - (lines[k].startMs - scrollMs / 2),
    [0, scrollMs],
    [0, 1],
    { ...clamp, easing: scrollEasing }
  );
  const focus = Math.max(k, 0);
  const centerY = lines.length === 0 ? 0 : k <= 0 ? center(0) : center(k - 1) + (center(k) - center(k - 1)) * progress;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        position: "relative",
        height: windowHeight,
        fontSize,
        fontWeight,
        color,
        textAlign: "center",
        overflow: "hidden",
        maskImage: edgeFade(visibleLines),
        WebkitMaskImage: edgeFade(visibleLines)
      },
      children: /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            transform: `translateY(${windowHeight / 2 - centerY}px)`
          },
          children: lines.map((line, i) => {
            const weight = i === focus ? progress : i === focus - 1 ? 1 - progress : 0;
            const rest = i < focus ? pastOpacity : futureOpacity;
            return /* @__PURE__ */ jsx(
              "div",
              {
                ref: lineRef(i),
                style: {
                  lineHeight: LINE_HEIGHT,
                  marginBottom: `${LINE_GAP_EM}em`,
                  textShadow: shadow ? LEGIBILITY_SHADOW : void 0
                },
                children: line.words.map((word, w) => {
                  const lit = interpolate(
                    timeMs - word.fromMs,
                    [-LIGHT_MS, 0],
                    [upcomingOpacity, 1],
                    clamp
                  );
                  return /* @__PURE__ */ jsxs(Fragment, { children: [
                    w > 0 && " ",
                    /* @__PURE__ */ jsx("span", { style: { opacity: rest + (lit - rest) * weight }, children: word.text })
                  ] }, word.key);
                })
              },
              line.index
            );
          })
        }
      )
    }
  );
}
export {
  CaptionTeleprompter
};
