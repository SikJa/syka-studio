/*
 * Terminal Cursor Zoom: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/terminal-cursor-zoom
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/terminal-cursor-zoom/index.tsx
import { AbsoluteFill, interpolate as interpolate2, useCurrentFrame as useCurrentFrame2 } from "./isla/cuadros";

// ../references/remocn/registry/remocn/terminal-simulator/index.tsx
import {
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { jsx, jsxs } from "react/jsx-runtime";
var DEFAULT_LINES = [
  { text: "npm run build", type: "command", delay: 0 },
  { text: "Resolving dependencies...", type: "log", delay: 6 },
  { text: "> remocn@1.0.0 build", type: "log", delay: 4 },
  { text: "> next build", type: "log", delay: 4 },
  { text: "Compiling...", type: "log", delay: 12 },
  { text: "Compiled successfully in 4.2s", type: "success", delay: 14 },
  { text: "Generating static pages (24/24)", type: "log", delay: 10 },
  { text: "Build completed without errors", type: "success", delay: 12 }
];
var TYPE_COLORS = {
  command: "#fafafa",
  log: "#a1a1aa",
  success: "#22c55e",
  error: "#ef4444"
};
function autoPause(line) {
  if (line.pause !== void 0) return line.pause;
  if (line.text.trimEnd().endsWith("...")) return 18;
  return 0;
}
function TerminalSimulator({
  lines = DEFAULT_LINES,
  prompt = "$",
  title = "~/projects/remocn",
  background = "#0a0a0a",
  chromeColor = "#1a1a1a",
  fontSize = 18,
  charsPerFrame = 1,
  chunkSize = 1,
  speed = 1,
  className
}) {
  const frame = useCurrentFrame() * speed;
  const { fps } = useVideoConfig();
  const lineHeight = Math.round(fontSize * 1.6);
  const visibleLines = 8;
  const windowWidth = 900;
  const windowHeight = 480;
  const starts = [];
  let acc = 10;
  for (let i = 0; i < lines.length; i++) {
    const delay = lines[i].delay ?? 8;
    acc += delay;
    starts.push(acc);
    const typingFrames = Math.ceil(
      lines[i].text.length / (chunkSize * charsPerFrame)
    );
    acc += typingFrames + autoPause(lines[i]);
  }
  let translateY = 0;
  for (let i = visibleLines; i < lines.length; i++) {
    if (frame >= starts[i]) {
      translateY -= lineHeight;
    }
  }
  return /* @__PURE__ */ jsx(
    "div",
    {
      className,
      style: {
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      },
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            width: windowWidth,
            height: windowHeight,
            background,
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)",
            display: "flex",
            flexDirection: "column",
            fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, monospace"
          },
          children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  height: 40,
                  background: chromeColor,
                  display: "flex",
                  alignItems: "center",
                  padding: "0 16px",
                  gap: 8,
                  borderBottom: "1px solid rgba(255,255,255,0.06)"
                },
                children: [
                  /* @__PURE__ */ jsx(Light, { color: "#ff5f57" }),
                  /* @__PURE__ */ jsx(Light, { color: "#febc2e" }),
                  /* @__PURE__ */ jsx(Light, { color: "#28c840" }),
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      style: {
                        flex: 1,
                        textAlign: "center",
                        color: "#71717a",
                        fontSize: 13
                      },
                      children: title
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  flex: 1,
                  padding: 20,
                  overflow: "hidden",
                  position: "relative"
                },
                children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: {
                      position: "absolute",
                      left: 20,
                      right: 20,
                      top: 20,
                      translate: `0 ${translateY}px`
                    },
                    children: lines.map((line, index) => /* @__PURE__ */ jsx(
                      Sequence,
                      {
                        from: Math.round(starts[index] / speed),
                        layout: "none",
                        children: /* @__PURE__ */ jsx(
                          TerminalLineRow,
                          {
                            line,
                            prompt,
                            fontSize,
                            lineHeight,
                            charsPerFrame,
                            chunkSize,
                            fps,
                            speed
                          }
                        )
                      },
                      index
                    ))
                  }
                )
              }
            )
          ]
        }
      )
    }
  );
}
function Light({ color }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        width: 12,
        height: 12,
        borderRadius: "50%",
        background: color,
        opacity: 0.85
      }
    }
  );
}
function TerminalLineRow({
  line,
  prompt,
  fontSize,
  lineHeight,
  charsPerFrame,
  chunkSize,
  fps,
  speed
}) {
  const localFrame = useCurrentFrame() * speed;
  const totalChars = line.text.length;
  const linearRevealed = Math.floor(
    interpolate(localFrame, [0, totalChars / charsPerFrame], [0, totalChars], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    })
  );
  const revealed = Math.min(
    totalChars,
    Math.ceil(linearRevealed / chunkSize) * chunkSize
  );
  const visible = line.text.substring(0, revealed);
  const typingDone = revealed >= totalChars;
  const cursorVisible = Math.floor(localFrame / fps * 2) % 2 === 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        height: lineHeight,
        fontSize,
        color: TYPE_COLORS[line.type],
        display: "flex",
        alignItems: "center",
        whiteSpace: "pre"
      },
      children: [
        line.type === "command" && /* @__PURE__ */ jsx("span", { style: { color: "#22c55e", marginRight: 8 }, children: prompt }),
        /* @__PURE__ */ jsx("span", { children: visible }),
        !typingDone && cursorVisible && /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              display: "inline-block",
              width: fontSize * 0.55,
              height: fontSize,
              background: TYPE_COLORS[line.type],
              marginLeft: 2
            }
          }
        )
      ]
    }
  );
}

// ../references/remocn/registry/remocn/terminal-cursor-zoom/index.tsx
import { jsx as jsx2 } from "react/jsx-runtime";
var STAGE_WIDTH = 1280;
var STAGE_HEIGHT = 720;
var WINDOW_WIDTH = 900;
var WINDOW_HEIGHT = 480;
var CONTENT_PADDING = 20;
var CHROME_HEIGHT = 40;
var PROMPT_GAP = 8;
var FIRST_LINE_FRAME = 10;
function TerminalCursorZoom({
  command = "npx shadcn add @remocn/terminal-cursor-zoom",
  zoom = 2.8,
  fontSize = 20,
  prompt = "$",
  title = "~/code/remocn-demo",
  charsPerFrame = 1,
  chunkSize = 1,
  speed = 1,
  className
}) {
  const frame = useCurrentFrame2();
  const charWidth = fontSize * 0.6;
  const windowLeft = (STAGE_WIDTH - WINDOW_WIDTH) / 2;
  const windowTop = (STAGE_HEIGHT - WINDOW_HEIGHT) / 2;
  const textStartX = windowLeft + CONTENT_PADDING + prompt.length * charWidth + PROMPT_GAP;
  const lineHeight = Math.round(fontSize * 1.6);
  const cursorY = windowTop + CHROME_HEIGHT + CONTENT_PADDING + lineHeight / 2;
  const lineStart = Math.round(FIRST_LINE_FRAME / speed);
  const localFrame = (frame - lineStart) * speed;
  const linearRevealed = Math.floor(
    interpolate2(
      localFrame,
      [0, command.length / charsPerFrame],
      [0, command.length],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      }
    )
  );
  const revealed = Math.min(
    command.length,
    Math.ceil(linearRevealed / chunkSize) * chunkSize
  );
  const cursorX = textStartX + revealed * charWidth;
  const tx = STAGE_WIDTH / 2 - zoom * cursorX;
  const ty = STAGE_HEIGHT / 2 - zoom * cursorY;
  return /* @__PURE__ */ jsx2(AbsoluteFill, { className, style: { overflow: "hidden" }, children: /* @__PURE__ */ jsx2(
    "div",
    {
      style: {
        position: "absolute",
        left: 0,
        top: 0,
        width: STAGE_WIDTH,
        height: STAGE_HEIGHT,
        translate: `${tx}px ${ty}px`,
        scale: `${zoom}`,
        transformOrigin: "0 0"
      },
      children: /* @__PURE__ */ jsx2(
        TerminalSimulator,
        {
          lines: [{ text: command, type: "command", delay: 0 }],
          prompt,
          title,
          fontSize,
          charsPerFrame,
          chunkSize,
          speed
        }
      )
    }
  ) });
}
export {
  TerminalCursorZoom
};
