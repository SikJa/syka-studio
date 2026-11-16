/*
 * Split Flap: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caption-split-flap
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/caption-split-flap/index.tsx
import { Fragment } from "react";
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

// ../references/remocn/registry/remocn/caption-split-flap/index.tsx
import { Fragment as Fragment2, jsx, jsxs } from "react/jsx-runtime";
var ENTER_MS = 160;
var EXIT_MS = 220;
var RISE_EM = 0.14;
var FLIP_MS = 60;
var MIN_SETTLE_MS = 350;
var TILE_W = 0.78;
var TILE_H = 1.2;
var TILE_GAP = 0.06;
var GLYPH_SCALE = 0.8;
var RADIUS = 0.08;
var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
var enterEasing = Easing.bezier(0.2, 0.8, 0.2, 1);
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function flapFrame(target, seed, index, count, fromMs, windowMs, timeMs) {
  const flips = 3 + Math.floor(random(`${seed}-flips`) * 4);
  const share = count > 1 ? index / (count - 1) : 1;
  const endMs = fromMs + windowMs * (0.55 + 0.45 * share);
  const flipMs = Math.min(FLIP_MS, (endMs - fromMs) / flips);
  const startMs = endMs - flips * flipMs;
  if (timeMs < startMs) return { current: "", next: "", progress: null };
  if (timeMs >= endMs) return { current: target, next: target, progress: null };
  const glyphAt = (k2) => {
    if (k2 <= 0) return "";
    if (k2 >= flips) return target;
    return GLYPHS[Math.floor(random(`${seed}-${k2}`) * GLYPHS.length)];
  };
  const elapsed = (timeMs - startMs) / flipMs;
  const k = Math.floor(elapsed);
  return { current: glyphAt(k), next: glyphAt(k + 1), progress: elapsed - k };
}
var TOP_HALF = "inset(0 0 50% 0)";
var BOTTOM_HALF = "inset(50% 0 0 0)";
function Leaf({
  char,
  tileColor,
  clipPath,
  transform,
  brightness = 1
}) {
  const style = {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: tileColor,
    borderRadius: `${RADIUS}em`,
    clipPath,
    transform,
    transformOrigin: "50% 50%",
    filter: brightness < 1 ? `brightness(${brightness})` : void 0
  };
  return /* @__PURE__ */ jsx("span", { style, children: /* @__PURE__ */ jsx("span", { style: { fontSize: `${GLYPH_SCALE}em`, lineHeight: 1 }, children: char }) });
}
function Tile({ frame, tileColor }) {
  const perspective = `perspective(${TILE_H * 4}em)`;
  const { current, next, progress } = frame;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      style: {
        position: "relative",
        display: "inline-block",
        width: `${TILE_W}em`,
        height: `${TILE_H}em`,
        flexShrink: 0
      },
      children: [
        progress === null ? /* @__PURE__ */ jsx(Leaf, { char: current, tileColor }) : /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx(Leaf, { char: next, tileColor, clipPath: TOP_HALF }),
          /* @__PURE__ */ jsx(Leaf, { char: current, tileColor, clipPath: BOTTOM_HALF }),
          progress < 0.5 ? /* @__PURE__ */ jsx(
            Leaf,
            {
              char: current,
              tileColor,
              clipPath: TOP_HALF,
              transform: `${perspective} rotateX(${-180 * progress}deg)`,
              brightness: 1 - 0.7 * progress
            }
          ) : /* @__PURE__ */ jsx(
            Leaf,
            {
              char: next,
              tileColor,
              clipPath: BOTTOM_HALF,
              transform: `${perspective} rotateX(${180 * (1 - progress)}deg)`,
              brightness: 0.65 + 0.7 * (progress - 0.5)
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            style: {
              position: "absolute",
              left: 0,
              right: 0,
              top: "50%",
              height: "max(1px, 0.025em)",
              transform: "translateY(-50%)",
              background: "rgba(0, 0, 0, 0.6)"
            }
          }
        )
      ]
    }
  );
}
function CaptionSplitFlap({
  captions,
  combineTokensWithinMilliseconds = 1e3,
  holdMs = DEFAULT_HOLD_MS,
  fontSize = 56,
  fontWeight = 800,
  color = "#ffffff",
  tileColor = "#111111",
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
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        fontSize,
        fontWeight,
        color,
        lineHeight: TILE_H + 0.24,
        textAlign: "center",
        opacity: Math.min(enter, exit),
        transform: `translateY(${(1 - enter) * RISE_EM}em)`
      },
      children: groupCaptionWords(state.tokens).map((word, w) => {
        const first = word[0];
        const fromMs = first.token.fromMs;
        const toMs = word[word.length - 1].token.toMs;
        const windowMs = Math.max(toMs - fromMs, MIN_SETTLE_MS);
        const chars = Array.from(captionWordText(word));
        return /* @__PURE__ */ jsxs(Fragment, { children: [
          w > 0 && " ",
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                display: "inline-flex",
                gap: `${TILE_GAP}em`,
                verticalAlign: "top",
                paddingInline: `${TILE_GAP}em`
              },
              children: chars.map((char, c) => /* @__PURE__ */ jsx(
                Tile,
                {
                  tileColor,
                  frame: flapFrame(
                    char,
                    `${state.pageIndex}-${first.index}-${c}`,
                    c,
                    chars.length,
                    fromMs,
                    windowMs,
                    state.timeMs
                  )
                },
                c
              ))
            }
          )
        ] }, `${state.pageIndex}-${first.index}`);
      })
    }
  );
}
export {
  CaptionSplitFlap
};
