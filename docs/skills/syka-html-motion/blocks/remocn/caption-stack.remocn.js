/*
 * Stack: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-stack
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-stack/index.tsx
import { Fragment } from "react";
import { Easing, interpolate } from "./isla/cuadros";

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
function findWindowIndex(windows, timeMs) {
  let lo = 0;
  let hi = windows.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    if (windows[mid].startMs <= timeMs) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  if (found === -1) return -1;
  return timeMs < windows[found].endMs ? found : -1;
}
function tokenProgress(fromMs, toMs, timeMs) {
  if (timeMs < fromMs) return 0;
  if (toMs <= fromMs) return 1;
  return Math.min(1, (timeMs - fromMs) / (toMs - fromMs));
}
function getTokenStates(page, timeMs) {
  let activeIndex = -1;
  page.tokens.forEach((token, i) => {
    if (token.fromMs <= timeMs) activeIndex = i;
  });
  const tokens = page.tokens.map(
    (token, i) => ({
      text: token.text.trim(),
      spaceBefore: i > 0 && /^\s/.test(token.text),
      fromMs: token.fromMs,
      toMs: token.toMs,
      progress: tokenProgress(token.fromMs, token.toMs, timeMs),
      status: i < activeIndex ? "spoken" : i === activeIndex ? "active" : "upcoming"
    })
  );
  return { activeIndex, tokens };
}
function getCaptionsState(windows, timeMs) {
  const found = findWindowIndex(windows, timeMs);
  if (found === -1) return null;
  const window = windows[found];
  const { activeIndex, tokens } = getTokenStates(window.page, timeMs);
  const before = found > 0 ? windows[found - 1] : null;
  const previous = before && !before.endsInSilence ? {
    page: before.page,
    pageIndex: before.index,
    tokens: getTokenStates(before.page, before.endMs).tokens
  } : null;
  return {
    page: window.page,
    pageIndex: window.index,
    speaker: window.speaker,
    timeMs,
    activeIndex,
    tokens,
    sinceStartMs: timeMs - window.startMs,
    untilEndMs: window.endMs - timeMs,
    holdRoomMs: window.endMs - window.speechEndMs,
    endsInSilence: window.endsInSilence,
    previous
  };
}
function getExitWindowMs(state, exitMs) {
  return Math.max(1, Math.min(exitMs, state.holdRoomMs));
}
function groupCaptionWords(tokens) {
  const words = [];
  tokens.forEach((token, index) => {
    const current = words[words.length - 1];
    if (!current || token.spaceBefore) {
      words.push([{ index, token }]);
    } else {
      current.push({ index, token });
    }
  });
  return words;
}
function normalizeCaptionWord(text) {
  return text.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^\p{L}\p{N}']/gu, "");
}
function createKeywordMatcher(keywords = []) {
  const set = new Set(keywords.map(normalizeCaptionWord).filter(Boolean));
  return (text) => set.has(normalizeCaptionWord(text));
}
function captionWordText(word) {
  return word.map(({ token }) => token.text).join("");
}
function useCaptions({
  captions,
  combineTokensWithinMilliseconds,
  holdMs = DEFAULT_HOLD_MS
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const windows = useMemo(
    () => buildCaptionPages(captions, { combineTokensWithinMilliseconds, holdMs }),
    [captions, combineTokensWithinMilliseconds, holdMs]
  );
  return getCaptionsState(windows, frame / fps * 1e3);
}

// ../references/remocn/registry/remocn/caption-stack/index.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var WORDS_PER_LINE = 2;
var EXIT_MS = 220;
var FADE_IN_MS = 120;
var RISE_MS = 220;
var RISE_EM = 0.3;
var LEGIBILITY_SHADOW = "0 2px 3px rgba(0, 0, 0, 0.5), 0 4px 16px rgba(0, 0, 0, 0.35)";
var riseEasing = Easing.bezier(0.2, 0.8, 0.2, 1);
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function buildLines(words, isEmphasis) {
  const lines = [];
  let current = [];
  const flush = () => {
    if (current.length > 0) {
      lines.push({ words: current, emphasis: false });
      current = [];
    }
  };
  words.forEach((word, i) => {
    if (isEmphasis(word, i)) {
      flush();
      lines.push({ words: [word], emphasis: true });
      return;
    }
    current.push(word);
    if (current.length >= WORDS_PER_LINE) flush();
  });
  flush();
  return lines;
}
function longestWordIndex(words) {
  let longest = -1;
  let longestLength = 0;
  words.forEach((word, i) => {
    const length = normalizeCaptionWord(captionWordText(word)).length;
    if (length > longestLength) {
      longest = i;
      longestLength = length;
    }
  });
  return longest;
}
function CaptionStack({
  captions,
  combineTokensWithinMilliseconds = 1600,
  holdMs = DEFAULT_HOLD_MS,
  fontSize = 64,
  fontWeight = 800,
  color = "#ffffff",
  keywords,
  emphasisScale = 1.7,
  emphasisColor = "#facc15",
  shadow = true,
  className
}) {
  const state = useCaptions({
    captions,
    combineTokensWithinMilliseconds,
    holdMs
  });
  if (!state) return null;
  const words = groupCaptionWords(state.tokens);
  const hasKeywords = keywords !== void 0 && keywords.length > 0;
  const isKeyword = createKeywordMatcher(keywords);
  const longest = hasKeywords ? -1 : longestWordIndex(words);
  const lines = buildLines(
    words,
    (word, i) => hasKeywords ? isKeyword(captionWordText(word)) : i === longest
  );
  const exit = state.endsInSilence ? interpolate(
    state.untilEndMs,
    [0, getExitWindowMs(state, EXIT_MS)],
    [0, 1],
    clamp
  ) : 1;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        fontSize,
        fontWeight,
        color,
        lineHeight: 1,
        textAlign: "center",
        opacity: exit
      },
      children: lines.map((line) => /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            fontSize: line.emphasis ? `${emphasisScale}em` : void 0,
            color: line.emphasis ? emphasisColor : void 0
          },
          children: line.words.map((word, w) => {
            const sinceMs = state.timeMs - word[0].token.fromMs;
            const arrived = sinceMs >= 0;
            const rise = arrived ? interpolate(sinceMs, [0, RISE_MS], [0, 1], {
              ...clamp,
              easing: riseEasing
            }) : 0;
            const opacity = arrived ? interpolate(sinceMs, [0, FADE_IN_MS], [0, 1], clamp) : 0;
            return /* @__PURE__ */ jsxs(Fragment, { children: [
              w > 0 && " ",
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    display: "inline-block",
                    whiteSpace: "nowrap",
                    opacity,
                    transform: `translateY(${(1 - rise) * RISE_EM}em)`,
                    textShadow: shadow ? LEGIBILITY_SHADOW : void 0
                  },
                  children: word.map(({ index, token }) => /* @__PURE__ */ jsx("span", { children: token.text }, index))
                }
              )
            ] }, word[0].index);
          })
        },
        `${state.pageIndex}-${line.words[0][0].index}`
      ))
    }
  );
}
export {
  CaptionStack
};
