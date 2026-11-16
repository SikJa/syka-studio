/*
 * Cube: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-cube
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-cube/index.tsx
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

// ../references/remocn/registry/remocn/caption-cube/index.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var LINE_HEIGHT = 1.3;
var DEPTH_EM = LINE_HEIGHT / 2;
var TURN_MS = 320;
var EXIT_MS = 280;
var PERSPECTIVE_EM = 10;
var LEGIBILITY_SHADOW = "0 2px 3px rgba(0, 0, 0, 0.5), 0 4px 16px rgba(0, 0, 0, 0.35)";
var turnEasing = Easing.bezier(0.65, 0, 0.35, 1);
var exitEasing = Easing.bezier(0.7, 0, 0.84, 0);
function CubeFace({
  tokens,
  activeIndex,
  activeColor,
  angle,
  before,
  style
}) {
  const facing = Math.max(0, Math.cos(angle * Math.PI / 180));
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        whiteSpace: "nowrap",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        opacity: 0.35 + 0.65 * facing,
        transform: `${before}rotateX(${angle}deg) translateZ(${DEPTH_EM}em)`,
        ...style
      },
      children: groupCaptionWords(tokens).map((word, w) => /* @__PURE__ */ jsxs(Fragment, { children: [
        w > 0 && " ",
        word.map(({ index, token }) => /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              color: activeColor !== void 0 && index === activeIndex ? activeColor : void 0
            },
            children: token.text
          },
          index
        ))
      ] }, word[0].index))
    }
  );
}
function CaptionCube({
  captions,
  combineTokensWithinMilliseconds = 800,
  holdMs = DEFAULT_HOLD_MS,
  fontSize = 64,
  fontWeight = 800,
  color = "#ffffff",
  tintActive = false,
  activeColor = "#facc15",
  shadow = true,
  className
}) {
  const state = useCaptions({
    captions,
    combineTokensWithinMilliseconds,
    holdMs
  });
  if (!state) return null;
  const turnMs = Math.max(
    1,
    Math.min(TURN_MS, state.sinceStartMs + state.untilEndMs)
  );
  const turn = interpolate(state.sinceStartMs, [0, turnMs], [0, 1], {
    easing: turnEasing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const exitProgress = state.endsInSilence ? exitEasing(
    Math.min(
      1,
      Math.max(0, 1 - state.untilEndMs / getExitWindowMs(state, EXIT_MS))
    )
  ) : 0;
  const currentAngle = (turn - 1) * 90 + exitProgress * 90;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        position: "relative",
        fontSize,
        fontWeight,
        color,
        lineHeight: LINE_HEIGHT,
        height: `${LINE_HEIGHT}em`,
        textAlign: "center",
        textShadow: shadow ? LEGIBILITY_SHADOW : void 0,
        perspective: `${PERSPECTIVE_EM}em`
      },
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            position: "relative",
            height: "100%",
            transformStyle: "preserve-3d",
            transform: `translateZ(${-DEPTH_EM}em)`
          },
          children: [
            state.previous && turn < 1 ? /* @__PURE__ */ jsx(
              CubeFace,
              {
                tokens: state.previous.tokens,
                activeIndex: -1,
                activeColor: void 0,
                angle: turn * 90,
                before: "translateX(-50%) ",
                style: { position: "absolute", top: 0, left: "50%" }
              },
              `page-${state.previous.pageIndex}`
            ) : null,
            /* @__PURE__ */ jsx(
              CubeFace,
              {
                tokens: state.tokens,
                activeIndex: state.activeIndex,
                activeColor: tintActive ? activeColor : void 0,
                angle: currentAngle,
                before: ""
              },
              `page-${state.pageIndex}`
            )
          ]
        }
      )
    }
  );
}
export {
  CaptionCube
};
