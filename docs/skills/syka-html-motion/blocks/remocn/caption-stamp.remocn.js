/*
 * Stamp: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-stamp
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-stamp/index.tsx
import { Fragment, useId } from "react";
import { Easing, interpolate, random } from "./isla/cuadros";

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

// ../references/remocn/registry/remocn/caption-stamp/index.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var ENTER_MS = 160;
var EXIT_MS = 220;
var RISE_EM = 0.14;
var SLAM_MS = 90;
var SETTLE_MS = 170;
var INK_MS = 50;
var PAD_EM = 0.16;
var BORDER_EM = 0.06;
var RADIUS_EM = 0.08;
var LEGIBILITY_SHADOW = "0 2px 3px rgba(0, 0, 0, 0.5), 0 4px 16px rgba(0, 0, 0, 0.35)";
var enterEasing = Easing.bezier(0.2, 0.8, 0.2, 1);
var slamEasing = Easing.in(Easing.quad);
var settleEasing = Easing.out(Easing.quad);
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function stampScale(sinceMs) {
  if (sinceMs <= SLAM_MS) {
    return interpolate(sinceMs, [0, SLAM_MS], [1.8, 0.96], {
      ...clamp,
      easing: slamEasing
    });
  }
  return interpolate(sinceMs, [SLAM_MS, SETTLE_MS], [0.96, 1], {
    ...clamp,
    easing: settleEasing
  });
}
function CaptionStamp({
  captions,
  combineTokensWithinMilliseconds = 1200,
  holdMs = DEFAULT_HOLD_MS,
  fontSize = 64,
  fontWeight = 800,
  color = "#ffffff",
  keywords,
  stampColor = "#ef4444",
  texture = true,
  shadow = true,
  className
}) {
  const filterId = `caption-stamp-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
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
  const words = groupCaptionWords(state.tokens);
  const isKeyword = createKeywordMatcher(keywords);
  const byKeyword = keywords !== void 0 && keywords.length > 0;
  let longest = -1;
  let longestLength = 0;
  if (!byKeyword) {
    words.forEach((word, w) => {
      const length = normalizeCaptionWord(captionWordText(word)).length;
      if (length > longestLength) {
        longest = w;
        longestLength = length;
      }
    });
  }
  const textShadow = shadow ? LEGIBILITY_SHADOW : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className,
      style: {
        position: "relative",
        fontSize,
        fontWeight,
        color,
        lineHeight: 1.2,
        textAlign: "center",
        opacity: Math.min(enter, exit),
        transform: `translateY(${(1 - enter) * RISE_EM}em)`
      },
      children: [
        texture && /* @__PURE__ */ jsx(
          "svg",
          {
            "aria-hidden": true,
            width: 0,
            height: 0,
            style: { position: "absolute", overflow: "hidden" },
            children: /* @__PURE__ */ jsxs("filter", { id: filterId, x: "-10%", y: "-20%", width: "120%", height: "140%", children: [
              /* @__PURE__ */ jsx(
                "feTurbulence",
                {
                  type: "fractalNoise",
                  baseFrequency: "0.45",
                  numOctaves: 2,
                  seed: 4,
                  result: "warp"
                }
              ),
              /* @__PURE__ */ jsx(
                "feDisplacementMap",
                {
                  in: "SourceGraphic",
                  in2: "warp",
                  scale: fontSize * 0.035,
                  xChannelSelector: "R",
                  yChannelSelector: "G",
                  result: "rough"
                }
              ),
              /* @__PURE__ */ jsx(
                "feTurbulence",
                {
                  type: "fractalNoise",
                  baseFrequency: "0.8",
                  numOctaves: 1,
                  seed: 9,
                  result: "grain"
                }
              ),
              /* @__PURE__ */ jsx(
                "feColorMatrix",
                {
                  in: "grain",
                  type: "matrix",
                  values: "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -10 6.8",
                  result: "holes"
                }
              ),
              /* @__PURE__ */ jsx("feComposite", { in: "rough", in2: "holes", operator: "in" })
            ] })
          }
        ),
        words.map((word, w) => {
          const key = `${state.pageIndex}-${word[0].index}`;
          const text = captionWordText(word);
          const stamped = byKeyword ? isKeyword(text) : w === longest;
          if (!stamped) {
            return /* @__PURE__ */ jsxs(Fragment, { children: [
              w > 0 && " ",
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    display: "inline-block",
                    whiteSpace: "nowrap",
                    textShadow
                  },
                  children: text
                }
              )
            ] }, key);
          }
          const sinceMs = state.timeMs - word[0].token.fromMs;
          const rotation = -8 + random(`caption-stamp-${state.pageIndex}-${word[0].index}`) * 5;
          return /* @__PURE__ */ jsxs(Fragment, { children: [
            w > 0 && " ",
            /* @__PURE__ */ jsxs(
              "span",
              {
                style: {
                  position: "relative",
                  display: "inline-block",
                  whiteSpace: "nowrap"
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        opacity: interpolate(
                          sinceMs,
                          [SLAM_MS * 0.6, SLAM_MS],
                          [1, 0],
                          clamp
                        ),
                        textShadow
                      },
                      children: text
                    }
                  ),
                  sinceMs >= 0 && /* @__PURE__ */ jsx(
                    "span",
                    {
                      "aria-hidden": true,
                      style: {
                        position: "absolute",
                        left: `-${PAD_EM}em`,
                        right: `-${PAD_EM}em`,
                        top: "8%",
                        bottom: "4%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        lineHeight: 1,
                        color: stampColor,
                        border: `${BORDER_EM}em solid ${stampColor}`,
                        borderRadius: `${RADIUS_EM}em`,
                        opacity: interpolate(sinceMs, [0, INK_MS], [0, 1], clamp),
                        transform: `rotate(${rotation}deg) scale(${stampScale(sinceMs)})`,
                        filter: texture ? `url(#${filterId})` : void 0
                      },
                      children: text
                    }
                  )
                ]
              }
            )
          ] }, key);
        })
      ]
    }
  );
}
export {
  CaptionStamp
};
