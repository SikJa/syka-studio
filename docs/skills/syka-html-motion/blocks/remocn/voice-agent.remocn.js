/*
 * Voice Agent: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/voice-agent
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Hanken Grotesk) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:GeistMono
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("GeistMono", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// fuente:HankenGrotesk
import { cargarFuente as cargarFuente2 } from "./isla/fuentes";
var loadFont2 = (estilo, opciones) => cargarFuente2("HankenGrotesk", estilo, opciones);
var fontFamily2 = loadFont2().fontFamily;

// ../references/remocn/registry/remocn/voice-agent/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { GshGround } from "./isla/gsh";
import { jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: fontFamily3 } = loadFont2("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var { fontFamily: mono } = loadFont("normal", {
  weights: ["400"],
  subsets: ["latin"]
});
var DEFAULT_TURNS = [
  {
    speaker: "agent",
    text: "Hi, this is Ava at Fernway. How can I help you tonight?"
  },
  {
    speaker: "caller",
    text: "Can I get a table for four this Saturday?"
  },
  {
    speaker: "agent",
    text: "Saturday works. I have 7:30 on the patio, or 8:15 inside if you would rather stay warm.",
    interruptedAfter: 12
  },
  {
    speaker: "caller",
    text: "7:30 on the patio. It’s a birthday, too."
  },
  {
    speaker: "agent",
    text: "Lovely, booking that for you now.",
    tool: {
      name: "book_table",
      pending: "Booking table at Fernway",
      done: "Booked table at Fernway",
      detail: "Sat · 7:30 pm · 4 guests",
      result: "FW-2841"
    }
  },
  {
    speaker: "agent",
    text: "You’re all set. Patio for four at 7:30, and I’ve added a birthday note."
  }
];
var DEFAULT_SUMMARY = [
  { label: "Guest", value: "Maya Chen · party of 4" },
  { label: "When", value: "Sat, Oct 26 · 7:30 pm" },
  { label: "Seating", value: "Patio" },
  { label: "Note", value: "Birthday, bring a candle" },
  { label: "Confirmation", value: "FW-2841", mono: true }
];
var ICONS = {
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM19 11a7 7 0 0 1-14 0M12 18v3",
  volume: "M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13",
  grid: "M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01",
  calendar: "M8 2.5v3.5M16 2.5v3.5M3.5 9.5h17M5.5 4.5h13a2 2 0 0 1 2 2v12.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z",
  check: "M20 6.5 9.5 17 4 11.5",
  download: "M12 3.5v11M7.5 10 12 14.5l4.5-4.5M4 16v2.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V16",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  chevron: "M9 6l6 6-6 6",
  phone: "M21 16.4v2.8a1.9 1.9 0 0 1-2.1 1.9 18.8 18.8 0 0 1-8.2-2.9 18.5 18.5 0 0 1-5.7-5.7A18.8 18.8 0 0 1 2.1 4.2 1.9 1.9 0 0 1 4 2h2.8a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.8.7 2.7a1.9 1.9 0 0 1-.4 2L7.8 9.5a15.2 15.2 0 0 0 5.7 5.7l1.2-1.2a1.9 1.9 0 0 1 2-.4c.9.3 1.8.6 2.7.7a1.9 1.9 0 0 1 1.6 1.9z",
  sms: "M4 5.5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-4.5 3.5v-3.5H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z"
};
var BARS = 30;
var WPF = 2.4;
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var MOVE = Easing.bezier(0.65, 0, 0.35, 1);
var CAMERA = Easing.bezier(0.87, 0, 0.13, 1);
var clampX = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var tween = (f, a, b, easing = ENTER) => interpolate(f, [a, b], [0, 1], { ...clampX, easing });
function palette(theme) {
  return theme === "dark" ? {
    win: "#0f1211",
    side: "#131716",
    hair: "rgba(255,255,255,0.07)",
    text: "#eceeed",
    muted: "#9ba3a0",
    faint: "#67706d",
    idle: "rgba(255,255,255,0.12)",
    callerBar: "#eceeed",
    green: "#45d39a",
    red: "#e5484d",
    shadow: "0 0 0 1px rgba(255,255,255,0.09), 0 40px 90px -20px rgba(0,0,0,0.7)",
    card: "#161a19",
    cardShadow: "0 0 0 1px rgba(255,255,255,0.08)",
    scrim: "rgba(1,6,5,0.28)",
    dark: true
  } : {
    win: "#ffffff",
    side: "#f7f8f7",
    hair: "rgba(16,24,20,0.08)",
    text: "#141a17",
    muted: "#5d6662",
    faint: "#929a96",
    idle: "rgba(16,24,20,0.12)",
    callerBar: "#27302c",
    green: "#13894f",
    red: "#e5484d",
    shadow: "0 0 0 1px rgba(16,24,20,0.06), 0 2px 4px rgba(16,24,20,0.04), 0 30px 70px -20px rgba(10,60,45,0.28)",
    card: "#ffffff",
    cardShadow: "0 0 0 1px rgba(16,24,20,0.07), 0 1px 3px rgba(16,24,20,0.05), 0 8px 20px -10px rgba(16,24,20,0.12)",
    scrim: "rgba(240,246,243,0.22)",
    dark: false
  };
}
function Icon({
  name,
  color,
  size = 18,
  stroke = 1.75,
  style
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      style: { flexShrink: 0, display: "block", ...style },
      "aria-hidden": true,
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d: ICONS[name],
          fill: "none",
          stroke: color,
          strokeWidth: name === "grid" || name === "more" ? 3 : stroke,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    }
  );
}
function Spinner({
  color,
  size,
  frame
}) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      "aria-hidden": true,
      style: { display: "block", transform: `rotate(${frame * 18}deg)` },
      children: [
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: 12,
            cy: 12,
            r: 9,
            fill: "none",
            stroke: color,
            strokeOpacity: 0.2,
            strokeWidth: 2
          }
        ),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: "M12 3a9 9 0 0 1 9 9",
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
function Lane({
  label,
  state,
  lvl,
  seed,
  frame,
  color,
  pal,
  barsH
}) {
  const active = lvl > 0.04;
  return /* @__PURE__ */ jsxs("div", { style: { padding: "18px 0" }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "baseline", gap: 10 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 18, color: pal.text }, children: label }),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            marginLeft: "auto",
            fontSize: 16,
            color: active ? color : pal.faint
          },
          children: state
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          marginTop: 14,
          height: barsH,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        },
        children: Array.from({ length: BARS }, (_, i) => {
          const c = (i - (BARS - 1) / 2) / (BARS / 2);
          const shape = 0.35 + 0.65 * Math.exp(-c * c * 1.6);
          const n = noise(seed + i, frame / 1.7 + i * 0.37);
          const h = 4 + (barsH - 4) * lvl * shape * (0.12 + 0.88 * n ** 1.4);
          const on = interpolate(lvl, [0, 0.12], [0, 1], clampX);
          return /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 4,
                height: h,
                borderRadius: 2,
                background: on > 0.5 ? color : pal.idle,
                opacity: on > 0.5 ? 0.5 + 0.5 * shape : 1
              }
            },
            i
          );
        })
      }
    )
  ] });
}
function Grow({ p, children }) {
  return /* @__PURE__ */ jsx("div", { style: { display: "grid", gridTemplateRows: `${p}fr` }, children: /* @__PURE__ */ jsx("div", { style: { minHeight: 0, overflow: "hidden" }, children }) });
}
function ToolRow({
  tool,
  start,
  done,
  frame,
  pal,
  accent
}) {
  const inP = tween(frame, start, start + 10);
  const swap = tween(frame, done, done + 8, MOVE);
  const ok = spring({
    frame: frame - done,
    fps: 30,
    config: CHIP
  });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        marginTop: 10,
        display: "flex",
        alignItems: "center",
        gap: 10,
        height: 28,
        fontSize: 16,
        color: pal.muted,
        whiteSpace: "nowrap",
        opacity: inP,
        transform: `translateY(${(1 - inP) * 8}px)`
      },
      children: [
        /* @__PURE__ */ jsxs("div", { style: { position: "relative", width: 18, height: 18 }, children: [
          /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: 0, opacity: 1 - swap }, children: /* @__PURE__ */ jsx(Spinner, { color: accent, size: 18, frame }) }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                position: "absolute",
                inset: 0,
                opacity: swap,
                transform: `scale(${Math.max(0, ok)})`
              },
              children: /* @__PURE__ */ jsx(Icon, { name: "check", color: pal.green, size: 18, stroke: 2 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { position: "relative" }, children: [
          /* @__PURE__ */ jsx("span", { style: { opacity: 1 - swap }, children: tool.pending }),
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                position: "absolute",
                left: 0,
                top: 0,
                opacity: swap,
                color: pal.text
              },
              children: tool.done
            }
          )
        ] }),
        tool.detail ? /* @__PURE__ */ jsxs("span", { style: { color: pal.faint }, children: [
          "· ",
          tool.detail
        ] }) : null,
        tool.result ? /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              fontFamily: mono,
              fontSize: 15.5,
              color: pal.green,
              opacity: swap,
              transform: `translateX(${(1 - swap) * -6}px)`
            },
            children: tool.result
          }
        ) : null
      ]
    }
  );
}
function TurnRow({
  p,
  frame,
  pal,
  accent,
  agentName,
  callerName,
  startSeconds
}) {
  const agent = p.turn.speaker === "agent";
  const cut = p.turn.interruptedAfter ? tween(frame, p.end - 2, p.end + 6) : 0;
  return /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 18, padding: "11px 0" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          width: 52,
          flexShrink: 0,
          fontFamily: mono,
          fontSize: 15.5,
          lineHeight: "26px",
          color: pal.faint,
          fontVariantNumeric: "tabular-nums"
        },
        children: clock(startSeconds + p.start / 30)
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "baseline",
            gap: 10,
            fontSize: 16,
            lineHeight: "26px"
          },
          children: [
            /* @__PURE__ */ jsx("span", { style: { color: agent ? accent : pal.muted }, children: agent ? agentName : callerName }),
            p.turn.interruptedAfter && cut > 0 ? /* @__PURE__ */ jsx("span", { style: { color: pal.faint, opacity: cut }, children: "interrupted" }) : null
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            marginTop: 2,
            fontSize: 19,
            lineHeight: 1.45,
            color: pal.text,
            textWrap: "pretty"
          },
          children: p.words.map((w, k) => {
            const o = tween(frame, p.wordAt[k], p.wordAt[k] + 5);
            return /* @__PURE__ */ jsxs(
              "span",
              {
                style: { opacity: 0.15 + 0.85 * o, color: pal.text },
                children: [
                  w,
                  k < p.words.length - 1 ? " " : ""
                ]
              },
              k
            );
          })
        }
      ),
      p.turn.tool ? /* @__PURE__ */ jsx(
        ToolRow,
        {
          tool: p.turn.tool,
          start: p.toolStart,
          done: p.toolDone,
          frame,
          pal,
          accent
        }
      ) : null
    ] })
  ] });
}
function SummaryCard({
  rows,
  title,
  status,
  at,
  frame,
  fps,
  pal,
  callerLine
}) {
  const inP = spring({ frame: frame - at, fps, config: CARD });
  return /* @__PURE__ */ jsx("div", { style: { padding: "8px 2px 4px" }, children: /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        borderRadius: 14,
        background: pal.card,
        boxShadow: pal.cardShadow,
        opacity: Math.min(1, inP * 1.6),
        transform: `translateY(${(1 - inP) * 24}px)`,
        overflow: "hidden"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "baseline",
              gap: 12,
              padding: "14px 20px 12px",
              borderBottom: `1px solid ${pal.hair}`
            },
            children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 18, color: pal.text }, children: title }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 16, color: pal.green }, children: status })
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { style: { padding: "8px 20px" }, children: rows.map((r, i) => {
          const a = tween(frame, at + 4 + i * 2, at + 14 + i * 2);
          return /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                height: 32,
                fontSize: 16,
                opacity: a,
                transform: `translateY(${(1 - a) * 6}px)`
              },
              children: [
                /* @__PURE__ */ jsx("span", { style: { width: 132, color: pal.faint }, children: r.label }),
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      color: pal.text,
                      fontFamily: r.mono ? mono : void 0,
                      fontSize: r.mono ? 15.5 : 16
                    },
                    children: r.value
                  }
                )
              ]
            },
            r.label
          );
        }) }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              padding: "11px 20px 13px",
              borderTop: `1px solid ${pal.hair}`,
              fontSize: 16,
              color: pal.muted,
              opacity: tween(
                frame,
                at + 6 + rows.length * 2,
                at + 16 + rows.length * 2
              )
            },
            children: [
              "Confirmation texted to ",
              callerLine
            ]
          }
        )
      ]
    }
  ) });
}
function VoiceAgent({
  agentName = "Ava",
  agentRole = "Fernway concierge",
  callerName = "Maya Chen",
  callerLine = "+1 (415) ••• 0192",
  turns = DEFAULT_TURNS,
  summaryTitle = "Call summary",
  summaryStatus = "Booked",
  summary = DEFAULT_SUMMARY,
  startSeconds = 41,
  theme = "light",
  accent = "#3B5BFD",
  speed = 1,
  ground,
  groundParams
}) {
  const frame = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const tall = height > width;
  const DW = tall ? 720 : 1280;
  const DH = tall ? 1280 : 720;
  const u = Math.min(width / DW, height / DH);
  const pal = palette(theme);
  const tl = plan(turns);
  const ended = tween(frame, tl.callEnd, tl.callEnd + 8, MOVE);
  const callSec = startSeconds + Math.min(frame, tl.callEnd) / 30;
  const winIn = spring({ frame, fps, config: HEAVY });
  const agentLvl = level(tl.turns, "agent", frame) * (1 - ended);
  const callerLvl = level(tl.turns, "caller", frame) * (1 - ended);
  const toolLive = tl.turns.find(
    (p) => p.turn.tool && frame >= p.toolStart && frame < p.toolDone
  );
  const agentState = ended > 0.5 ? "Ended" : agentLvl > 0.04 ? "Speaking" : toolLive ? "Working" : "Listening";
  const callerState = ended > 0.5 ? "Ended" : callerLvl > 0.04 ? "Speaking" : "Listening";
  const latency = Math.round(380 + 90 * noise(3, frame / 18));
  const cam = interpolate(
    frame,
    [tl.summaryAt - 10, tl.summaryAt + 40],
    [1, 1.025],
    {
      ...clampX,
      easing: CAMERA
    }
  );
  const live = 1 - ended;
  const endPress = spring({ frame: frame - tl.callEnd + 2, fps, config: CHIP }) - spring({ frame: frame - tl.callEnd - 3, fps, config: CHIP });
  const L = tall ? { win: { x: 56, y: 100, w: 608, h: 1080 }, sideW: 608, sideH: 352 } : { win: { x: 136, y: 50, w: 1008, h: 620 }, sideW: 340, sideH: 0 };
  const headH = 64;
  const rise = (at) => {
    const p = spring({ frame: frame - at, fps, config: CARD });
    return {
      opacity: Math.min(1, p * 1.6),
      transform: `translateY(${(1 - p) * 12}px)`
    };
  };
  const sidePanel = /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        width: tall ? "auto" : L.sideW,
        height: tall ? L.sideH : "auto",
        flexShrink: 0,
        borderRight: tall ? "none" : `1px solid ${pal.hair}`,
        borderBottom: tall ? `1px solid ${pal.hair}` : "none",
        background: pal.side,
        padding: tall ? "8px 28px 20px" : "12px 28px 24px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column"
      },
      children: [
        /* @__PURE__ */ jsx("div", { style: rise(6), children: /* @__PURE__ */ jsx(
          Lane,
          {
            label: agentName,
            state: agentState,
            lvl: agentLvl,
            seed: 11,
            frame,
            color: accent,
            pal,
            barsH: tall ? 44 : 84
          }
        ) }),
        /* @__PURE__ */ jsx("div", { style: { height: 1, background: pal.hair, ...rise(8) } }),
        /* @__PURE__ */ jsx("div", { style: rise(10), children: /* @__PURE__ */ jsx(
          Lane,
          {
            label: callerName,
            state: callerState,
            lvl: callerLvl,
            seed: 47,
            frame,
            color: pal.callerBar,
            pal,
            barsH: tall ? 44 : 84
          }
        ) }),
        tall ? null : /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              marginTop: 8,
              paddingTop: 12,
              borderTop: `1px solid ${pal.hair}`,
              ...rise(12)
            },
            children: [
              ["Caller", callerLine],
              ["Latency", ended > 0.5 ? "—" : `${latency} ms`]
            ].map(([kk, v]) => /* @__PURE__ */ jsxs(
              "div",
              {
                style: {
                  display: "flex",
                  justifyContent: "space-between",
                  height: 32,
                  alignItems: "center",
                  fontSize: 16
                },
                children: [
                  /* @__PURE__ */ jsx("span", { style: { color: pal.faint }, children: kk }),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        color: pal.muted,
                        fontFamily: mono,
                        fontSize: 15.5,
                        fontVariantNumeric: "tabular-nums"
                      },
                      children: v
                    }
                  )
                ]
              },
              kk
            ))
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              marginTop: "auto",
              display: "flex",
              gap: 10,
              ...rise(14)
            },
            children: [
              ["mic", "volume"].map((n) => /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    background: pal.card,
                    boxShadow: pal.cardShadow,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 1 - 0.5 * ended
                  },
                  children: /* @__PURE__ */ jsx(Icon, { name: n, color: pal.muted, size: 20 })
                },
                n
              )),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    flex: 1,
                    height: 48,
                    borderRadius: 24,
                    background: live > 0.5 ? pal.red : pal.card,
                    boxShadow: live > 0.5 ? "none" : pal.cardShadow,
                    color: live > 0.5 ? "#fff" : pal.muted,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    fontSize: 17,
                    transform: `scale(${1 - 0.04 * Math.max(0, endPress)})`
                  },
                  children: [
                    /* @__PURE__ */ jsx(
                      Icon,
                      {
                        name: "phone",
                        color: live > 0.5 ? "#fff" : pal.muted,
                        size: 18,
                        style: { transform: "rotate(135deg)" }
                      }
                    ),
                    live > 0.5 ? "End call" : "Call ended"
                  ]
                }
              )
            ]
          }
        )
      ]
    }
  );
  return /* @__PURE__ */ jsxs(AbsoluteFill, { style: { fontFamily: fontFamily3, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx(
      GshGround,
      {
        preset: ground ?? "kiruna",
        params: groundParams ?? (pal.dark ? void 0 : {
          background: "#edf3f0",
          colors: ["#ffffff", "#bfe9d9", "#7cc9ad", "#e2ece7"],
          grain: 0.05
        }),
        timeOffset: 6,
        timeScale: 0.3
      }
    ),
    /* @__PURE__ */ jsx(AbsoluteFill, { style: { background: pal.scrim } }),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: (width - DW * u) / 2,
          top: (height - DH * u) / 2,
          width: DW,
          height: DH,
          transformOrigin: "0 0",
          transform: `scale(${u})`
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: L.win.x,
              top: L.win.y,
              width: L.win.w,
              height: L.win.h,
              borderRadius: 18,
              background: pal.win,
              boxShadow: pal.shadow,
              overflow: "hidden",
              opacity: Math.min(1, winIn * 2),
              transform: `translateY(${(1 - winIn) * 80}px) scale(${(0.96 + 0.04 * winIn) * cam})`,
              transformOrigin: "60% 70%",
              display: "flex",
              flexDirection: "column"
            },
            children: [
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    height: headH,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    padding: "0 28px",
                    borderBottom: `1px solid ${pal.hair}`,
                    gap: 14
                  },
                  children: [
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          width: 32,
                          height: 32,
                          borderRadius: 16,
                          background: accent,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        },
                        children: /* @__PURE__ */ jsx("svg", { width: 18, height: 18, viewBox: "0 0 24 24", "aria-hidden": true, children: /* @__PURE__ */ jsx(
                          "path",
                          {
                            d: "M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3",
                            stroke: "#fff",
                            strokeWidth: 2,
                            strokeLinecap: "round"
                          }
                        ) })
                      }
                    ),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 18, color: pal.text }, children: agentName }),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 16, color: pal.faint }, children: agentRole }),
                    /* @__PURE__ */ jsxs(
                      "div",
                      {
                        style: {
                          marginLeft: "auto",
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          fontSize: 16,
                          color: live > 0.5 ? pal.red : pal.muted
                        },
                        children: [
                          /* @__PURE__ */ jsx(
                            "div",
                            {
                              style: {
                                width: 8,
                                height: 8,
                                borderRadius: 4,
                                background: live > 0.5 ? pal.red : pal.faint,
                                opacity: live > 0.5 ? 0.55 + 0.45 * Math.abs(Math.cos(frame / 12)) : 1
                              }
                            }
                          ),
                          live > 0.5 ? "Live" : "Ended",
                          /* @__PURE__ */ jsx(
                            "span",
                            {
                              style: {
                                fontFamily: mono,
                                fontSize: 16,
                                color: pal.text,
                                fontVariantNumeric: "tabular-nums",
                                width: 52,
                                textAlign: "right"
                              },
                              children: clock(callSec)
                            }
                          )
                        ]
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: {
                    flex: 1,
                    minHeight: 0,
                    display: "flex",
                    flexDirection: tall ? "column" : "row"
                  },
                  children: [
                    sidePanel,
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          flex: 1,
                          minHeight: 0,
                          minWidth: 0,
                          overflow: "hidden",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "flex-end",
                          padding: "0 32px 24px 28px",
                          WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 40px)",
                          maskImage: "linear-gradient(to bottom, transparent 0, #000 40px)"
                        },
                        children: /* @__PURE__ */ jsxs("div", { style: { marginBottom: "auto", paddingTop: 14 }, children: [
                          tl.turns.map((p, i) => {
                            const g = tween(frame, p.start - 3, p.start + 7, MOVE);
                            if (g <= 0) return null;
                            return /* @__PURE__ */ jsx(Grow, { p: g, children: /* @__PURE__ */ jsx(
                              "div",
                              {
                                style: {
                                  opacity: tween(frame, p.start - 1, p.start + 7)
                                },
                                children: /* @__PURE__ */ jsx(
                                  TurnRow,
                                  {
                                    p,
                                    frame,
                                    pal,
                                    accent,
                                    agentName,
                                    callerName,
                                    startSeconds
                                  }
                                )
                              }
                            ) }, i);
                          }),
                          frame >= tl.callEnd ? /* @__PURE__ */ jsx(Grow, { p: tween(frame, tl.callEnd, tl.callEnd + 8, MOVE), children: /* @__PURE__ */ jsxs(
                            "div",
                            {
                              style: {
                                display: "flex",
                                alignItems: "center",
                                gap: 14,
                                padding: "14px 0 10px",
                                fontSize: 16,
                                color: pal.faint,
                                fontVariantNumeric: "tabular-nums"
                              },
                              children: [
                                /* @__PURE__ */ jsx(
                                  "div",
                                  {
                                    style: { flex: 1, height: 1, background: pal.hair }
                                  }
                                ),
                                "Call ended · ",
                                clock(callSec),
                                /* @__PURE__ */ jsx(
                                  "div",
                                  {
                                    style: { flex: 1, height: 1, background: pal.hair }
                                  }
                                )
                              ]
                            }
                          ) }) : null,
                          frame >= tl.summaryAt - 2 ? /* @__PURE__ */ jsx(
                            Grow,
                            {
                              p: tween(frame, tl.summaryAt - 2, tl.summaryAt + 10, MOVE),
                              children: /* @__PURE__ */ jsx(
                                SummaryCard,
                                {
                                  rows: summary,
                                  title: summaryTitle,
                                  status: summaryStatus,
                                  at: tl.summaryAt,
                                  frame,
                                  fps,
                                  pal,
                                  callerLine
                                }
                              )
                            }
                          ) : null
                        ] })
                      }
                    )
                  ]
                }
              )
            ]
          }
        )
      }
    )
  ] });
}
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(seed, t) {
  const i = Math.floor(t);
  const f = t - i;
  const k = f * f * (3 - 2 * f);
  return hash(seed * 57 + i) * (1 - k) + hash(seed * 57 + i + 1) * k;
}
var clock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function plan(turns) {
  let t = 12;
  const out = [];
  for (const turn of turns) {
    const all = turn.text.split(" ");
    const n = Math.min(all.length, turn.interruptedAfter ?? all.length);
    const words = all.slice(0, n);
    if (turn.interruptedAfter) {
      words[n - 1] = `${words[n - 1].replace(/[,.]$/, "")}—`;
    }
    const wordAt = [];
    let w = t;
    for (const word of words) {
      wordAt.push(w);
      w += WPF + (/[,.?!]$/.test(word) ? 3 : 0);
    }
    const end = w + 2;
    let toolStart = -1;
    let toolDone = -1;
    let next = end + 9;
    if (turn.tool) {
      toolStart = end + 3;
      toolDone = toolStart + 30;
      next = toolDone + 10;
    } else if (turn.interruptedAfter) {
      next = end - 5;
    }
    out.push({ turn, words, wordAt, start: t, end, toolStart, toolDone });
    t = next;
  }
  const callEnd = (out[out.length - 1]?.end ?? 0) + 12;
  return { turns: out, callEnd, summaryAt: callEnd + 10 };
}
function voiceAgentDuration(turns = DEFAULT_TURNS) {
  return Math.ceil(plan(turns).summaryAt + 40);
}
function level(turns, speaker, f) {
  let v = 0;
  for (const p of turns) {
    if (p.turn.speaker !== speaker) continue;
    const on = tween(f, p.start - 2, p.start + 2) * (1 - tween(f, p.end - 3, p.end + 2, Easing.bezier(0.22, 1, 0.36, 1)));
    if (on <= 0) continue;
    let syl = 0;
    for (const at of p.wordAt) {
      const d = (f - at - 1) / 1.6;
      syl = Math.max(syl, Math.exp(-d * d));
    }
    v = Math.max(v, on * (0.42 + 0.58 * syl) * (0.75 + 0.25 * noise(9, f / 3)));
  }
  return v;
}
export {
  VoiceAgent,
  voiceAgentDuration
};
