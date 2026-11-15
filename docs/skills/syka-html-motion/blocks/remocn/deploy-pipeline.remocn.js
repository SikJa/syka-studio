/*
 * Deploy Pipeline: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/deploy-pipeline
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Geist
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Geist", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:GeistMono
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("GeistMono", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/deploy-pipeline/index.tsx
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { GshGround } from "./isla/gsh";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var geist = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var mono = loadFont2("normal", { weights: ["400"], subsets: ["latin"] });
var DEFAULT_LOGS = [
  { text: "Running build in Washington, D.C., USA (East) – iad1", wait: 0 },
  { text: "Build machine configuration: 4 cores, 8 GB" },
  { text: "Cloning git.kitebase.dev/remocn-web (branch main, commit a4f9c21)" },
  { text: "Cloning completed: 412.000ms", wait: 7 },
  { text: "Restored build cache from previous deployment (8kQ2v1Xa)" },
  { text: 'Running "bun install"' },
  {
    text: 'Warning: "engines": { "node": ">=20" } will upgrade the runtime on the next major',
    tone: "warn"
  },
  { text: "bun install v1.2.4 (a3f1e2c4)", tone: "muted", wait: 4 },
  { text: "312 packages installed [4.21s]", wait: 11 },
  { text: 'Running "bun run build"' },
  { text: "  Creating an optimized production build ...", wait: 4 },
  { text: "✓ Compiled successfully in 9.8s", tone: "success", wait: 13 },
  { text: "✓ Generating static pages (24/24)", tone: "success", wait: 6 },
  {
    text: "Route                         Size   First load",
    tone: "muted",
    wait: 5
  },
  { text: "┌ ○ /                       5.21 kB       112 kB", wait: 2 },
  { text: "├ ○ /docs                   3.08 kB       109 kB", wait: 2 },
  { text: "├ ƒ /api/render                 0 B       101 kB", wait: 2 },
  { text: "└ ○ /changelog              1.84 kB       104 kB", wait: 2 },
  { text: "Build completed in /out [21s]", wait: 6 },
  { text: "Deploying outputs...", wait: 5 },
  { text: "Deployment completed", tone: "success", wait: 10 }
];
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var MORPH = { damping: 200 };
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var EXIT = Easing.bezier(0.55, 0, 1, 0.45);
var CAMERA = Easing.bezier(0.87, 0, 0.13, 1);
var CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
var LOG_START = 16;
var ROW_H = 24;
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
var DARK = {
  dark: true,
  window: "#0B0C0E",
  raised: "#111215",
  text: "#EDEDEF",
  muted: "#8F9198",
  faint: "#5D5F66",
  rule: "rgba(255,255,255,0.07)",
  warnBg: "rgba(245,166,35,0.08)",
  warnText: "#F2B455",
  success: "#45D38E",
  amber: "#F5A623",
  skeleton: "rgba(255,255,255,0.05)",
  depth: "0 0 0 1px rgba(255,255,255,0.09), 0 12px 24px -12px rgba(0,0,0,0.6), 0 40px 90px -24px rgba(0,0,0,0.75)",
  outline: "rgba(255,255,255,0.1)",
  button: "#EDEDEF",
  buttonText: "#0B0C0E"
};
var LIGHT = {
  dark: false,
  window: "#FFFFFF",
  raised: "#F7F7F6",
  text: "#18181A",
  muted: "#6E6E73",
  faint: "#A3A3A8",
  rule: "rgba(20,20,30,0.08)",
  warnBg: "#FFF6E3",
  warnText: "#985200",
  success: "#14925A",
  amber: "#D98A0B",
  skeleton: "rgba(20,20,30,0.05)",
  depth: "0 0 0 1px rgba(20,22,30,0.06), 0 2px 4px rgba(20,22,30,0.04), 0 40px 90px -24px rgba(20,30,80,0.3)",
  outline: "rgba(0,0,0,0.1)",
  button: "#18181A",
  buttonText: "#FFFFFF"
};
var ICONS = {
  branch: "M6 3v12M18 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM18 9a9 9 0 01-9 9",
  commit: "M12 15a3 3 0 100-6 3 3 0 000 6zM3 12h6M15 12h6",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"
};
function Icon({
  name,
  size = 16,
  color
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      style: { flexShrink: 0 },
      children: /* @__PURE__ */ jsx("path", { d: ICONS[name] })
    }
  );
}
function Spinner({
  frame,
  size,
  track,
  color
}) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      style: { transform: `rotate(${frame * 14}deg)`, flexShrink: 0 },
      children: [
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: 12,
            cy: 12,
            r: 9,
            fill: "none",
            stroke: track,
            strokeWidth: 2
          }
        ),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: "M12 3a9 9 0 019 9",
            fill: "none",
            stroke: color,
            strokeWidth: 2,
            strokeLinecap: "round"
          }
        )
      ]
    }
  );
}
function Field({
  label,
  children,
  c
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: { display: "flex", flexDirection: "column", gap: 7, minWidth: 0 },
      children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: c.muted }, children: label }),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 16,
              color: c.text,
              whiteSpace: "nowrap"
            },
            children
          }
        )
      ]
    }
  );
}
function formatTime(ms) {
  const d = Math.floor(ms);
  const m = Math.floor(d / 6e4) % 60;
  const s = Math.floor(d / 1e3) % 60;
  const x = d % 1e3;
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(m)}:${p(s)}.${p(x, 3)}`;
}
function DeployPipeline({
  project = "remocn-web",
  deploymentId = "7Hq2xKfaW",
  commitMessage = "feat: launch video components",
  commitSha = "a4f9c21",
  branch = "main",
  domain = "remocn-web.kitebase.app",
  logs = DEFAULT_LOGS,
  buildSeconds = 21,
  preview,
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark",
  ground,
  groundParams
}) {
  const frame = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const tall = height > width;
  const SW = tall ? 720 : 1280;
  const SH = tall ? 1280 : 720;
  const u = Math.min(width / SW, height / SH);
  const c = theme === "dark" ? DARK : LIGHT;
  const sp = (at2, config) => spring({ frame: frame - at2, fps, config });
  const ease = (a, b, easing = ENTER) => interpolate(frame, [a, b], [0, 1], { ...CL, easing });
  const WIN = tall ? { x: 80, y: 290, w: 560, h: 900 } : { x: 140, y: 60, w: 1e3, h: 600 };
  const PAD = tall ? 22 : 26;
  const HEAD = 58;
  const PREV = tall ? { w: WIN.w - PAD * 2, h: Math.round((WIN.w - PAD * 2) * 9 / 16) } : { w: 256, h: 144 };
  const SUMMARY_H = tall ? PREV.h + 284 : PREV.h + 48;
  const LOG_TOP = HEAD + SUMMARY_H;
  const LOG_HEAD = 52;
  const LOG_ROWS = Math.floor((WIN.h - LOG_TOP - LOG_HEAD - 12) / ROW_H);
  const lines = logs.map((l) => typeof l === "string" ? { text: l } : l);
  const ats = [];
  let at = LOG_START;
  lines.forEach((l, i) => {
    at += l.wait ?? (i === 0 ? 0 : 3);
    ats.push(at);
  });
  const readyAt = (ats[ats.length - 1] ?? LOG_START) + 8;
  const ready = frame >= readyAt;
  const building = frame >= LOG_START && !ready;
  const elapsed = interpolate(
    frame,
    [LOG_START, readyAt],
    [0, buildSeconds],
    CL
  );
  const msPerFrame = buildSeconds * 1e3 / Math.max(1, readyAt - LOG_START);
  const baseMs = (2 * 60 + 11) * 1e3 + 204;
  const win = sp(0, HEAVY);
  const winFade = ease(0, 12);
  const cam = interpolate(frame, [0, 180], [1, 1.035], {
    ...CL,
    easing: CAMERA
  });
  const headIn = ease(4, 20);
  const appear = ats.map((t) => ease(t, t + 6));
  const total = appear.reduce((a, b) => a + b, 0);
  const scroll = Math.max(0, total - LOG_ROWS) * ROW_H;
  const previewS = sp(readyAt + 2, MORPH);
  const previewFade = ease(readyAt + 2, readyAt + 14);
  const skeletonOut = 1 - ease(readyAt, readyAt + 8, EXIT);
  const visitS = sp(readyAt + 10, CARD);
  const checkS = sp(readyAt, CHIP);
  const statusSwap = ease(readyAt, readyAt + 8);
  const shimmer = frame * 1.6 % 160 - 30;
  const statusColor = ready ? c.success : building ? c.amber : c.faint;
  const pulse = ready ? clamp((frame - readyAt) / 24) : frame % 26 / 26;
  const seconds = Math.floor(elapsed);
  const statusLabel = ready ? "Ready" : building ? "Building" : "Queued";
  const fieldsGrid = /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        flex: 1,
        display: "grid",
        gridTemplateColumns: tall ? "1fr 1fr" : "1fr 0.8fr 1.1fr",
        rowGap: tall ? 22 : 20,
        columnGap: 24,
        alignContent: "start",
        minWidth: 0
      },
      children: [
        /* @__PURE__ */ jsxs(Field, { label: "Status", c, children: [
          /* @__PURE__ */ jsxs(
            "span",
            {
              style: {
                position: "relative",
                width: 9,
                height: 9,
                display: "inline-block"
              },
              children: [
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      position: "absolute",
                      inset: 0,
                      borderRadius: 5,
                      background: statusColor,
                      opacity: (1 - pulse) * 0.35,
                      transform: `scale(${1 + pulse * 1.6})`
                    }
                  }
                ),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      position: "absolute",
                      inset: 0,
                      borderRadius: 5,
                      background: statusColor,
                      transform: `scale(${ready ? 0.6 + 0.4 * checkS : 1})`
                    }
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                display: "inline-block",
                opacity: ready ? statusSwap : 1,
                transform: `translateY(${ready ? (1 - statusSwap) * 8 : 0}px)`
              },
              children: statusLabel
            }
          )
        ] }),
        /* @__PURE__ */ jsx(Field, { label: "Duration", c, children: /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: frame < LOG_START ? "–" : `${seconds}s` }) }),
        tall ? null : /* @__PURE__ */ jsx(Field, { label: "Environment", c, children: "Production" }),
        /* @__PURE__ */ jsx("div", { style: { gridColumn: tall ? "1 / 3" : "1 / 3" }, children: /* @__PURE__ */ jsxs(Field, { label: "Domain", c, children: [
          /* @__PURE__ */ jsx(Icon, { name: "globe", size: 16, color: c.muted }),
          /* @__PURE__ */ jsx("span", { style: { color: ready ? c.text : c.faint }, children: domain }),
          ready ? /* @__PURE__ */ jsx(Icon, { name: "external", size: 14, color: c.muted }) : null
        ] }) }),
        /* @__PURE__ */ jsx("div", { style: { gridColumn: tall ? "1 / 3" : "auto" }, children: /* @__PURE__ */ jsxs(Field, { label: "Source", c, children: [
          /* @__PURE__ */ jsx(Icon, { name: "branch", size: 15, color: c.muted }),
          /* @__PURE__ */ jsx("span", { style: { fontFamily: mono.fontFamily, fontSize: 15 }, children: branch }),
          /* @__PURE__ */ jsx(Icon, { name: "commit", size: 15, color: c.muted }),
          /* @__PURE__ */ jsx("span", { style: { fontFamily: mono.fontFamily, fontSize: 15 }, children: commitSha }),
          tall ? /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                color: c.muted,
                overflow: "hidden",
                textOverflow: "ellipsis"
              },
              children: commitMessage
            }
          ) : null
        ] }) })
      ]
    }
  );
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        fontFamily: geist.fontFamily,
        WebkitFontSmoothing: "antialiased",
        overflow: "hidden"
      },
      children: [
        /* @__PURE__ */ jsx(
          GshGround,
          {
            preset: ground ?? (c.dark ? "film-blue" : "paper-crease"),
            params: groundParams,
            timeOffset: c.dark ? 5 : 3,
            timeScale: 0.4
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: (width - SW * u) / 2,
              top: (height - SH * u) / 2,
              width: SW,
              height: SH,
              transform: `scale(${u})`,
              transformOrigin: "0 0"
            },
            children: [
              tall ? /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: WIN.x,
                    top: 150,
                    width: WIN.w,
                    fontSize: 52,
                    fontWeight: 300,
                    letterSpacing: "-0.035em",
                    lineHeight: 1.04,
                    color: c.dark ? "#F2F4F8" : "#16181D",
                    opacity: headIn,
                    transform: `translateY(${(1 - headIn) * 18}px)`,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap"
                  },
                  children: ready ? /* @__PURE__ */ jsxs(
                    "span",
                    {
                      style: {
                        display: "inline-block",
                        opacity: statusSwap,
                        transform: `translateY(${(1 - statusSwap) * 14}px)`
                      },
                      children: [
                        "Live in ",
                        buildSeconds,
                        "s"
                      ]
                    }
                  ) : /* @__PURE__ */ jsxs("span", { children: [
                    "Building",
                    /* @__PURE__ */ jsxs("span", { style: { color: c.muted }, children: [
                      " ",
                      "· ",
                      frame < LOG_START ? 0 : seconds,
                      "s"
                    ] })
                  ] })
                }
              ) : null,
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: WIN.x,
                    top: WIN.y,
                    width: WIN.w,
                    height: WIN.h,
                    borderRadius: 18,
                    overflow: "hidden",
                    background: c.window,
                    boxShadow: c.depth,
                    opacity: winFade,
                    transformOrigin: "50% 50%",
                    transform: `translateY(${(1 - win) * 60}px) scale(${(0.96 + 0.04 * win) * cam})`
                  },
                  children: [
                    /* @__PURE__ */ jsxs(
                      "div",
                      {
                        style: {
                          height: HEAD,
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: `0 ${PAD}px`,
                          boxShadow: `inset 0 -1px 0 ${c.rule}`,
                          fontSize: 15,
                          whiteSpace: "nowrap",
                          position: "relative"
                        },
                        children: [
                          /* @__PURE__ */ jsx(
                            "div",
                            {
                              style: {
                                position: "absolute",
                                left: 0,
                                bottom: 0,
                                height: 2,
                                width: `${elapsed / buildSeconds * 100}%`,
                                background: accent,
                                opacity: 1 - ease(readyAt + 2, readyAt + 12, EXIT)
                              }
                            }
                          ),
                          /* @__PURE__ */ jsx("span", { style: { color: c.text }, children: project }),
                          /* @__PURE__ */ jsx("span", { style: { color: c.faint }, children: "/" }),
                          tall ? null : /* @__PURE__ */ jsxs(Fragment, { children: [
                            /* @__PURE__ */ jsx("span", { style: { color: c.muted }, children: "Deployments" }),
                            /* @__PURE__ */ jsx("span", { style: { color: c.faint }, children: "/" })
                          ] }),
                          /* @__PURE__ */ jsx(
                            "span",
                            {
                              style: {
                                color: c.muted,
                                fontFamily: mono.fontFamily,
                                fontSize: 14
                              },
                              children: deploymentId
                            }
                          ),
                          /* @__PURE__ */ jsx("div", { style: { marginLeft: "auto" } }),
                          frame >= readyAt + 10 ? /* @__PURE__ */ jsxs(
                            "div",
                            {
                              style: {
                                display: "flex",
                                alignItems: "center",
                                gap: 7,
                                height: 34,
                                padding: "0 14px",
                                borderRadius: 9,
                                background: c.button,
                                color: c.buttonText,
                                fontSize: 15,
                                transformOrigin: "100% 50%",
                                transform: `scale(${0.85 + 0.15 * visitS})`,
                                opacity: clamp(visitS * 1.5)
                              },
                              children: [
                                "Visit",
                                /* @__PURE__ */ jsx(Icon, { name: "external", size: 14, color: c.buttonText })
                              ]
                            }
                          ) : null
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxs(
                      "div",
                      {
                        style: {
                          height: SUMMARY_H,
                          boxSizing: "border-box",
                          padding: `24px ${PAD}px`,
                          display: "flex",
                          flexDirection: tall ? "column" : "row",
                          gap: tall ? 26 : 32,
                          boxShadow: `inset 0 -1px 0 ${c.rule}`
                        },
                        children: [
                          /* @__PURE__ */ jsxs(
                            "div",
                            {
                              style: {
                                position: "relative",
                                width: PREV.w,
                                height: PREV.h,
                                flexShrink: 0,
                                borderRadius: 10,
                                overflow: "hidden",
                                background: c.raised
                              },
                              children: [
                                /* @__PURE__ */ jsxs(
                                  "div",
                                  {
                                    style: { position: "absolute", inset: 0, opacity: skeletonOut },
                                    children: [
                                      [
                                        [0.06, 0.1, 0.14, 0.05],
                                        [0.7, 0.08, 0.22, 0.07],
                                        [0.22, 0.34, 0.56, 0.1],
                                        [0.3, 0.5, 0.4, 0.07],
                                        [0.38, 0.66, 0.24, 0.09]
                                      ].map(([x, y, w, h]) => /* @__PURE__ */ jsx(
                                        "div",
                                        {
                                          style: {
                                            position: "absolute",
                                            left: `${x * 100}%`,
                                            top: `${y * 100}%`,
                                            width: `${w * 100}%`,
                                            height: `${h * 100}%`,
                                            borderRadius: 999,
                                            background: c.skeleton
                                          }
                                        },
                                        `${x}-${y}`
                                      )),
                                      /* @__PURE__ */ jsx(
                                        "div",
                                        {
                                          style: {
                                            position: "absolute",
                                            inset: 0,
                                            background: `linear-gradient(100deg, transparent ${shimmer - 24}%, ${c.dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.7)"} ${shimmer}%, transparent ${shimmer + 24}%)`
                                          }
                                        }
                                      )
                                    ]
                                  }
                                ),
                                ready ? /* @__PURE__ */ jsx(
                                  "div",
                                  {
                                    style: {
                                      position: "absolute",
                                      inset: 0,
                                      opacity: previewFade,
                                      transform: `scale(${1.06 - 0.06 * previewS})`,
                                      filter: `blur(${(1 - previewS) * 6}px)`
                                    },
                                    children: /* @__PURE__ */ jsx(
                                      Img,
                                      {
                                        src: preview ?? staticFile("hero.png"),
                                        style: {
                                          width: "100%",
                                          height: "100%",
                                          objectFit: "cover",
                                          display: "block"
                                        }
                                      }
                                    )
                                  }
                                ) : null,
                                /* @__PURE__ */ jsx(
                                  "div",
                                  {
                                    style: {
                                      position: "absolute",
                                      inset: 0,
                                      borderRadius: 10,
                                      boxShadow: `inset 0 0 0 1px ${c.outline}`
                                    }
                                  }
                                )
                              ]
                            }
                          ),
                          fieldsGrid
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsxs(
                      "div",
                      {
                        style: {
                          height: LOG_HEAD,
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: `0 ${PAD}px`
                        },
                        children: [
                          /* @__PURE__ */ jsx("span", { style: { fontSize: 16, color: c.text }, children: "Build logs" }),
                          /* @__PURE__ */ jsx(
                            "span",
                            {
                              style: {
                                marginLeft: "auto",
                                fontSize: 15,
                                color: c.muted,
                                fontVariantNumeric: "tabular-nums"
                              },
                              children: frame < LOG_START ? "" : `${seconds}s`
                            }
                          ),
                          ready ? /* @__PURE__ */ jsx(
                            "div",
                            {
                              style: {
                                width: 18,
                                height: 18,
                                borderRadius: 9,
                                background: c.success,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transform: `scale(${checkS})`
                              },
                              children: /* @__PURE__ */ jsx(
                                "svg",
                                {
                                  width: 11,
                                  height: 11,
                                  viewBox: "0 0 24 24",
                                  fill: "none",
                                  stroke: c.window,
                                  strokeWidth: 3,
                                  strokeLinecap: "round",
                                  strokeLinejoin: "round",
                                  children: /* @__PURE__ */ jsx("path", { d: "M5 12l5 5 9-10" })
                                }
                              )
                            }
                          ) : building ? /* @__PURE__ */ jsx(Spinner, { frame, size: 16, track: c.rule, color: c.amber }) : null
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          position: "absolute",
                          top: LOG_TOP + LOG_HEAD,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          overflow: "hidden",
                          fontFamily: mono.fontFamily,
                          fontSize: 14,
                          maskImage: `linear-gradient(to bottom, rgba(0,0,0,${1 - clamp(scroll / ROW_H)}) 0, #000 30px)`
                        },
                        children: /* @__PURE__ */ jsx("div", { style: { transform: `translateY(${-scroll}px)` }, children: lines.map((l, i) => {
                          const p = appear[i];
                          if (p <= 0) return null;
                          const tone = l.tone ?? "default";
                          const color = tone === "warn" ? c.warnText : tone === "success" ? c.success : tone === "muted" ? c.muted : c.text;
                          const ms = baseMs + (ats[i] - LOG_START) * msPerFrame + Math.floor(hash(i) * 90);
                          return /* @__PURE__ */ jsxs(
                            "div",
                            {
                              style: {
                                height: ROW_H,
                                display: "flex",
                                alignItems: "center",
                                padding: `0 ${PAD}px`,
                                background: tone === "warn" ? c.warnBg : "transparent",
                                opacity: p,
                                transform: `translateX(${(1 - p) * -10}px)`,
                                whiteSpace: "pre"
                              },
                              children: [
                                tall ? null : /* @__PURE__ */ jsx(
                                  "span",
                                  {
                                    style: { width: 104, flexShrink: 0, color: c.faint },
                                    children: formatTime(ms)
                                  }
                                ),
                                /* @__PURE__ */ jsx(
                                  "span",
                                  {
                                    style: {
                                      color,
                                      overflow: "hidden",
                                      textOverflow: "ellipsis"
                                    },
                                    children: l.text
                                  }
                                )
                              ]
                            },
                            `${i}-${l.text}`
                          );
                        }) })
                      }
                    )
                  ]
                }
              )
            ]
          }
        )
      ]
    }
  );
}
export {
  DeployPipeline
};
