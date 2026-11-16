/*
 * Knockout: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-knockout
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-knockout/index.tsx
import { Fragment, useId } from "react";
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

// ../references/remocn/registry/remocn/caption-knockout/index.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var ENTER_MS = 160;
var EXIT_MS = 220;
var RISE_EM = 0.14;
var PUNCH_MS = 120;
var PAD_Y_EM = 0.22;
var PAD_X_EM = 0.42;
var enterEasing = Easing.bezier(0.2, 0.8, 0.2, 1);
var punchEasing = Easing.bezier(0.2, 0.8, 0.2, 1);
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function holeFill(token, timeMs, upcomingOpacity) {
  const since = timeMs - token.fromMs;
  const hole = since < 0 ? upcomingOpacity : interpolate(since, [0, PUNCH_MS], [upcomingOpacity, 1], {
    ...clamp,
    easing: punchEasing
  });
  const level = Math.round(255 * (1 - Math.min(1, Math.max(0, hole))));
  return `rgb(${level}, ${level}, ${level})`;
}
function CaptionKnockout({
  captions,
  combineTokensWithinMilliseconds = 1200,
  holdMs = DEFAULT_HOLD_MS,
  fontSize = 64,
  fontWeight = 800,
  plateColor = "#ffffff",
  upcomingOpacity = 0.15,
  radius = 0.16,
  className
}) {
  const maskId = `caption-knockout-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const state = useCaptions({
    captions,
    combineTokensWithinMilliseconds,
    holdMs
  });
  const words = state ? groupCaptionWords(state.tokens) : [];
  const { wordRef, rects } = useCaptionWordRects(
    state ? state.pageIndex : -1,
    words.length
  );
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
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className,
      style: {
        position: "relative",
        fontSize,
        fontWeight,
        lineHeight: 1.2,
        textAlign: "center",
        padding: `${PAD_Y_EM}em ${PAD_X_EM}em`,
        opacity: Math.min(enter, exit),
        transform: `translateY(${(1 - enter) * RISE_EM}em)`
      },
      children: [
        rects && /* @__PURE__ */ jsxs(
          "svg",
          {
            "aria-hidden": true,
            width: "100%",
            height: "100%",
            style: {
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              overflow: "visible"
            },
            children: [
              /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
                "mask",
                {
                  id: maskId,
                  maskUnits: "userSpaceOnUse",
                  x: "0",
                  y: "0",
                  width: "100%",
                  height: "100%",
                  children: [
                    /* @__PURE__ */ jsx("rect", { width: "100%", height: "100%", fill: "#ffffff" }),
                    words.map((word, w) => {
                      const rect = rects[w];
                      if (!rect) return null;
                      return /* @__PURE__ */ jsx(
                        "text",
                        {
                          x: rect.left,
                          y: rect.top + rect.height / 2,
                          dominantBaseline: "central",
                          children: word.map(({ index, token }) => /* @__PURE__ */ jsx(
                            "tspan",
                            {
                              fill: holeFill(token, state.timeMs, upcomingOpacity),
                              children: token.text
                            },
                            index
                          ))
                        },
                        `${state.pageIndex}-${word[0].index}`
                      );
                    })
                  ]
                }
              ) }),
              /* @__PURE__ */ jsx(
                "rect",
                {
                  width: "100%",
                  height: "100%",
                  rx: radius * fontSize,
                  fill: plateColor,
                  mask: `url(#${maskId})`
                }
              )
            ]
          }
        ),
        words.map((word, w) => /* @__PURE__ */ jsxs(Fragment, { children: [
          w > 0 && " ",
          /* @__PURE__ */ jsx(
            "span",
            {
              ref: wordRef(w),
              style: {
                display: "inline-block",
                whiteSpace: "nowrap",
                color: "transparent"
              },
              children: word.map(({ index, token }) => /* @__PURE__ */ jsx("span", { children: token.text }, index))
            }
          )
        ] }, `${state.pageIndex}-${word[0].index}`))
      ]
    }
  );
}
export {
  CaptionKnockout
};
