/*
 * Label Maker: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-label-maker
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-label-maker/index.tsx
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

// ../references/remocn/registry/remocn/caption-label-maker/index.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var ENTER_MS = 160;
var EXIT_MS = 220;
var RISE_EM = 0.14;
var PRESS_MS = 50;
var PRESS_SCALE = 0.92;
var TILT_DEG = -1.5;
var PAD_Y = 0.16;
var LEAD_EM = 0.42;
var RADIUS = 0.16;
var EMBOSS = "0 1px 0 rgba(0, 0, 0, 0.55)";
var RELIEF = "inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1px 0 rgba(0, 0, 0, 0.5)";
var enterEasing = Easing.bezier(0.2, 0.8, 0.2, 1);
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function revealedCount(count, fromMs, toMs, timeMs) {
  if (timeMs < fromMs) return 0;
  const duration = Math.max(toMs - fromMs, 1);
  return Math.min(
    count,
    Math.floor((timeMs - fromMs) / duration * count) + 1
  );
}
function CaptionLabelMaker({
  captions,
  combineTokensWithinMilliseconds = 1e3,
  holdMs = DEFAULT_HOLD_MS,
  fontSize = 64,
  fontWeight = 800,
  color = "#ffffff",
  tapeColor = "#18181b",
  className
}) {
  const state = useCaptions({
    captions,
    combineTokensWithinMilliseconds,
    holdMs
  });
  if (!state) return null;
  const enter = interpolate(
    state.previous ? ENTER_MS : state.sinceStartMs,
    [0, ENTER_MS],
    [0, 1],
    { ...clamp, easing: enterEasing }
  );
  const exit = state.endsInSilence ? interpolate(
    state.untilEndMs,
    [0, getExitWindowMs(state, EXIT_MS)],
    [0, 1],
    clamp
  ) : 1;
  const segment = {
    display: "inline-block",
    verticalAlign: "top",
    background: tapeColor,
    paddingBlock: `${PAD_Y}em`,
    paddingRight: 1,
    marginRight: -1,
    boxShadow: RELIEF
  };
  const words = groupCaptionWords(state.tokens).map((word) => {
    const chars = Array.from(captionWordText(word));
    const fromMs = word[0].token.fromMs;
    const toMs = word[word.length - 1].token.toMs;
    return {
      key: `${state.pageIndex}-${word[0].index}`,
      chars,
      fromMs,
      toMs,
      revealed: revealedCount(chars.length, fromMs, toMs, state.timeMs)
    };
  });
  const last = words[words.length - 1];
  const finished = last !== void 0 && last.revealed === last.chars.length;
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        fontSize,
        fontWeight,
        color,
        lineHeight: 1.1,
        textAlign: "center",
        opacity: Math.min(enter, exit),
        transform: `translateY(${(1 - enter) * RISE_EM}em)`
      },
      children: /* @__PURE__ */ jsxs(
        "span",
        {
          style: {
            display: "inline-block",
            whiteSpace: "nowrap",
            transform: `rotate(${TILT_DEG}deg)`,
            filter: "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35))"
          },
          children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  ...segment,
                  width: `${LEAD_EM}em`,
                  borderRadius: `${RADIUS}em 0 0 ${RADIUS}em`
                },
                children: " "
              }
            ),
            words.map((word, w) => {
              const duration = Math.max(word.toMs - word.fromMs, 1);
              return /* @__PURE__ */ jsxs(Fragment, { children: [
                w > 0 && /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      ...segment,
                      visibility: word.revealed > 0 ? "visible" : "hidden"
                    },
                    children: " "
                  }
                ),
                word.chars.map((char, c) => {
                  const pressedAt = word.fromMs + c / word.chars.length * duration;
                  const press = interpolate(
                    state.timeMs - pressedAt,
                    [0, PRESS_MS],
                    [PRESS_SCALE, 1],
                    clamp
                  );
                  return /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        ...segment,
                        visibility: c < word.revealed ? "visible" : "hidden"
                      },
                      children: /* @__PURE__ */ jsx(
                        "span",
                        {
                          style: {
                            display: "inline-block",
                            transform: `scale(${press})`,
                            textShadow: EMBOSS
                          },
                          children: char
                        }
                      )
                    },
                    c
                  );
                })
              ] }, word.key);
            }),
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  ...segment,
                  width: `${LEAD_EM}em`,
                  borderRadius: `0 ${RADIUS}em ${RADIUS}em 0`,
                  visibility: finished ? "visible" : "hidden"
                },
                children: " "
              }
            )
          ]
        }
      )
    }
  );
}
export {
  CaptionLabelMaker
};
