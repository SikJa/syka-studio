/*
 * Channel Reactions: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/channel-reactions
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Onest
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Onest", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/channel-reactions/index.tsx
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
import { jsx, jsxs } from "react/jsx-runtime";
var onest = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"]
});
var PEOPLE = {
  maya: { name: "Maya Chen", color: "#B4577E" },
  leo: { name: "Leo Park", color: "#3E7F62" },
  priya: { name: "Priya Raman", color: "#B26B2C" },
  sam: { name: "Sam Ortiz", color: "#4A6FA8" }
};
var DEFAULT_REACTIONS = [
  { emoji: "🚀", count: 48 },
  { emoji: "🔥", count: 36 },
  { emoji: "🎉", count: 27 },
  { emoji: "👏", count: 19 },
  { emoji: "🙌", count: 12 }
];
var HISTORY = [
  {
    person: PEOPLE.sam,
    time: "9:48 AM",
    text: "Launch checklist is pinned. Shout if anything is still blocked."
  },
  {
    person: PEOPLE.leo,
    time: "10:02 AM",
    text: "Final cut is rendering now, about five minutes to go."
  },
  {
    person: PEOPLE.priya,
    time: "10:06 AM",
    text: "Changelog is merged and the docs are live."
  }
];
var DEFAULT_REPLIES = [
  {
    author: PEOPLE.leo,
    text: "Already rebuilding our onboarding video with it."
  },
  { author: PEOPLE.priya, text: "The captions tab alone is worth it." }
];
var CARD = { mass: 0.8, damping: 18, stiffness: 160 };
var HEAVY = { mass: 1, damping: 26, stiffness: 120 };
var CHIP = { mass: 0.5, damping: 12, stiffness: 200 };
var MORPH = { damping: 200 };
var PRESS = { mass: 0.4, damping: 14, stiffness: 420 };
var HAND = { mass: 0.9, damping: 22, stiffness: 140 };
var ENTER = Easing.bezier(0.32, 0.72, 0, 1);
var LIGHT = Easing.bezier(0.22, 1, 0.36, 1);
var EXIT = Easing.bezier(0.55, 0, 1, 0.45);
var CAMERA = Easing.bezier(0.87, 0, 0.13, 1);
var CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
function withAlpha(color, alpha) {
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.replace(/(.)/g, "$1$1") : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return color;
  const n = Number.parseInt(full, 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${alpha})`;
}
function palette(theme, accent) {
  const d = theme === "dark";
  return {
    dark: d,
    window: d ? "#141518" : "#FFFFFF",
    side: d ? "#101114" : "#F7F5F1",
    text: d ? "#DADBDE" : "#2A2926",
    strong: d ? "#F4F4F5" : "#151412",
    muted: d ? "#8E9097" : "#7A766F",
    rule: d ? "rgba(255,255,255,0.07)" : "rgba(30,28,24,0.08)",
    pill: d ? "rgba(255,255,255,0.06)" : "rgba(30,28,24,0.05)",
    link: d ? "#9DB4FF" : accent,
    hover: d ? "rgba(255,255,255,0.035)" : "rgba(30,28,24,0.03)",
    panel: d ? "#1E1F23" : "#FFFFFF",
    depth: d ? "0 0 0 1px rgba(255,255,255,0.09), 0 12px 24px -12px rgba(0,0,0,0.6), 0 40px 90px -24px rgba(0,0,0,0.7)" : "0 0 0 1px rgba(30,20,10,0.06), 0 2px 4px rgba(30,20,10,0.04), 0 40px 90px -24px rgba(90,40,10,0.32)",
    raised: d ? "0 0 0 1px rgba(255,255,255,0.09), 0 8px 18px -8px rgba(0,0,0,0.6)" : "0 0 0 1px rgba(30,28,24,0.07), 0 1px 2px rgba(30,28,24,0.05), 0 8px 18px -8px rgba(30,28,24,0.16)",
    outline: d ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
  };
}
function Avatar({ person, size }) {
  const initials = person.name.split(" ").map((w) => w[0]).join("").slice(0, size < 30 ? 1 : 2);
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: size * 0.28,
        background: person.color,
        color: "rgba(255,255,255,0.95)",
        fontSize: size * (size < 30 ? 0.46 : 0.38),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        letterSpacing: "0.02em"
      },
      children: initials
    }
  );
}
function Count({ value }) {
  return /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: Math.max(1, Math.floor(value)) });
}
function Grow({ p, children }) {
  return /* @__PURE__ */ jsx("div", { style: { display: "grid", gridTemplateRows: `${clamp(p, 0, 1)}fr` }, children: /* @__PURE__ */ jsx(
    "div",
    {
      style: { minHeight: 0, overflow: p >= 0.999 ? "visible" : "hidden" },
      children
    }
  ) });
}
function Message({
  person,
  time,
  pal,
  children,
  context,
  bg,
  pad
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        display: "flex",
        gap: 12,
        padding: `10px ${pad}px`,
        background: bg,
        position: "relative"
      },
      children: [
        /* @__PURE__ */ jsx(Avatar, { person, size: 38 }),
        /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
          context ? /* @__PURE__ */ jsxs("div", { style: { fontSize: 14, color: pal.muted, marginBottom: 2 }, children: [
            "replied to a thread: ",
            context
          ] }) : null,
          /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "baseline", gap: 8 }, children: [
            /* @__PURE__ */ jsx("span", { style: { fontSize: 16, color: pal.strong }, children: person.name }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: pal.muted }, children: time })
          ] }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontSize: 16,
                lineHeight: "24px",
                color: pal.text,
                marginTop: 1
              },
              children
            }
          )
        ] })
      ]
    }
  );
}
function MacCursor({ press }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: 22,
      height: 26,
      viewBox: "0 0 20 24",
      style: {
        transformOrigin: "2px 2px",
        transform: `scale(${1 - 0.12 * press})`,
        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
        overflow: "visible"
      },
      children: /* @__PURE__ */ jsx(
        "path",
        {
          d: "M2 2 L2 19.5 L6.6 15.4 L9.8 22.4 L12.9 21 L9.8 14.2 L16 14.2 Z",
          fill: "#FFFFFF",
          stroke: "#111114",
          strokeWidth: 1.1,
          strokeLinejoin: "round"
        }
      )
    }
  );
}
var I = {
  emoji: "M12 20 A8 8 0 1 1 12 4 A8 8 0 0 1 12 20 Z M9 10 H9.01 M15 10 H15.01 M8.5 14 C10 16 14 16 15.5 14",
  reply: "M5 6 H19 V16 H11 L7 19 V16 H5 Z",
  dots: "M12 6 H12.01 M12 12 H12.01 M12 18 H12.01",
  plus: "M12 6 V18 M6 12 H18",
  send: "M4 12 L20 5 L15 20 L11 13 Z",
  hash: "M9.5 4 L8 20 M16 4 L14.5 20 M5 9 H19.5 M4.5 15 H19",
  chev: "M7 10 L12 15 L17 10"
};
var ic = (d, color, size = 18) => /* @__PURE__ */ jsx(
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
    children: /* @__PURE__ */ jsx("path", { d })
  }
);
var CHANNELS = ["general", "design", "launch", "marketing"];
function Sidebar({
  pal,
  workspace,
  channel
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        width: 220,
        flexShrink: 0,
        background: pal.side,
        boxShadow: `inset -1px 0 0 ${pal.rule}`,
        padding: "18px 12px",
        boxSizing: "border-box"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              fontSize: 17,
              color: pal.strong,
              padding: "0 10px 18px",
              display: "flex",
              alignItems: "center",
              gap: 4,
              letterSpacing: "-0.01em"
            },
            children: [
              workspace,
              ic(I.chev, pal.muted, 16)
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: pal.muted, padding: "0 10px 8px" }, children: "Channels" }),
        CHANNELS.map((ch) => {
          const active = ch === "launch";
          const label = active ? channel : ch;
          return /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                gap: 8,
                height: 34,
                padding: "0 10px",
                borderRadius: 8,
                fontSize: 15,
                background: active ? pal.pill : void 0,
                color: active ? pal.strong : pal.muted
              },
              children: [
                ic(I.hash, active ? pal.strong : pal.muted, 15),
                label
              ]
            },
            ch
          );
        })
      ]
    }
  );
}
function ChannelReactions({
  author = PEOPLE.maya,
  message = "remocn v2 is live. Thirty new components, a captions tab, and a studio that renders right in your browser. Take it for a spin:",
  link = {
    url: "remocn.dev/v2",
    site: "remocn.dev",
    title: "remocn 2.0: launch videos from components",
    description: "Copy-paste Remotion components for every beat of your launch video."
  },
  image,
  reactions = DEFAULT_REACTIONS,
  replies = DEFAULT_REPLIES,
  replyCount = 14,
  workspace = "remocn",
  channel = "launch",
  headline = "Launch day, live",
  theme = "light",
  accent = "#3B5BFD",
  speed = 1,
  ground,
  groundParams
}) {
  const frame = useCurrentFrame() * speed;
  const { width, height, fps } = useVideoConfig();
  const tall = height > width;
  const SW = tall ? 720 : 1280;
  const SH = tall ? 1280 : 720;
  const u = Math.min(width / SW, height / SH);
  const pal = palette(theme, accent);
  const sp = (at, config, dur) => spring({ frame: frame - at, fps, config, durationInFrames: dur });
  const ease = (a, b, easing = ENTER) => interpolate(frame, [a, b], [0, 1], { ...CL, easing });
  const WIN = tall ? { x: 80, y: 290, w: 560, h: 880 } : { x: 140, y: 64, w: 1e3, h: 592 };
  const SIDE = tall ? 0 : 220;
  const PAD = tall ? 18 : 24;
  const mainW = WIN.w - SIDE;
  const win = sp(0, HEAVY);
  const winFade = ease(0, 12);
  const cam = interpolate(frame, [0, 220], [1, 1.03], {
    ...CL,
    easing: CAMERA
  });
  const headIn = ease(4, 20);
  const msgIn = sp(16, MORPH, 16);
  const msgFade = ease(16, 26);
  const unfurl = sp(30, MORPH, 16);
  const unfurlFade = ease(32, 44);
  const barW = 268;
  const barX = mainW - PAD - barW;
  const target = { x: barX + 24, y: -6 };
  const cursorKeys = [
    { f: 44, x: mainW + 40, y: 300 },
    { f: 76, x: target.x, y: target.y },
    { f: 86, x: target.x, y: target.y },
    { f: 112, x: mainW + 60, y: 380 }
  ];
  let cx = cursorKeys[0].x;
  let cy = cursorKeys[0].y;
  for (let i = 1; i < cursorKeys.length; i++) {
    const a = cursorKeys[i - 1];
    const b = cursorKeys[i];
    if (frame < a.f) break;
    const p = sp(a.f, HAND, b.f - a.f);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;
    const arc = Math.sin(clamp(p) * Math.PI) * Math.min(50, d * 0.16);
    cx = a.x + dx * p + dy / d * arc;
    cy = a.y + dy * p - dx / d * arc;
  }
  const press = sp(76, PRESS) - sp(81, PRESS);
  const cursorOpacity = ease(44, 52) * (1 - ease(104, 112, EXIT));
  const hover = ease(56, 64) * (1 - ease(92, 100, EXIT));
  const barIn = sp(58, CARD);
  const barOut = 1 - ease(90, 98, EXIT);
  const popAt = reactions.map((_, i) => i === 0 ? 80 : 86 + i * 6);
  const rowIn = sp(78, MORPH, 12);
  const threadIn = sp(104, MORPH, 14);
  const replyAt = replies.map((_, i) => 120 + i * 24);
  const threadAvatars = [PEOPLE.leo, PEOPLE.priya, PEOPLE.sam, PEOPLE.maya];
  const typing = 1 - ease(12, 18, EXIT);
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        fontFamily: onest.fontFamily,
        WebkitFontSmoothing: "antialiased",
        overflow: "hidden"
      },
      children: [
        /* @__PURE__ */ jsx(
          GshGround,
          {
            preset: ground ?? (pal.dark ? "hearth" : "paper-crease"),
            params: groundParams ?? (pal.dark || ground ? void 0 : {
              colors: ["#ff9a5c", "#ffc9a3", "#f6e3d3", "#a8553a"],
              background: "#f3ece4"
            }),
            timeOffset: pal.dark ? 4 : 5,
            timeScale: 0.35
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
                    color: pal.dark ? "#F6F2EE" : "#1E1A16",
                    opacity: headIn,
                    transform: `translateY(${(1 - headIn) * 18}px)`
                  },
                  children: headline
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
                    display: "flex",
                    background: pal.window,
                    boxShadow: pal.depth,
                    opacity: winFade,
                    transformOrigin: "50% 50%",
                    transform: `translateY(${(1 - win) * 60}px) scale(${(0.96 + 0.04 * win) * cam})`
                  },
                  children: [
                    SIDE ? /* @__PURE__ */ jsx(Sidebar, { pal, workspace, channel }) : null,
                    /* @__PURE__ */ jsxs(
                      "div",
                      {
                        style: {
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          minWidth: 0
                        },
                        children: [
                          /* @__PURE__ */ jsxs(
                            "div",
                            {
                              style: {
                                height: 60,
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                padding: `0 ${PAD}px`,
                                boxShadow: `inset 0 -1px 0 ${pal.rule}`
                              },
                              children: [
                                /* @__PURE__ */ jsxs(
                                  "span",
                                  {
                                    style: {
                                      fontSize: 18,
                                      color: pal.strong,
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 6,
                                      letterSpacing: "-0.01em"
                                    },
                                    children: [
                                      ic(I.hash, pal.muted, 17),
                                      channel
                                    ]
                                  }
                                ),
                                /* @__PURE__ */ jsxs(
                                  "div",
                                  {
                                    style: {
                                      marginLeft: "auto",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 8,
                                      color: pal.muted,
                                      fontSize: 15
                                    },
                                    children: [
                                      /* @__PURE__ */ jsx(
                                        "svg",
                                        {
                                          width: 18,
                                          height: 18,
                                          viewBox: "0 0 24 24",
                                          fill: "none",
                                          stroke: pal.muted,
                                          strokeWidth: 1.5,
                                          strokeLinecap: "round",
                                          children: /* @__PURE__ */ jsx("path", { d: "M9 11 A3.5 3.5 0 1 0 9 4 A3.5 3.5 0 0 0 9 11 Z M3 20 C3 16.5 5.7 14 9 14 C12.3 14 15 16.5 15 20 M16 4.3 A3.5 3.5 0 0 1 16 10.7 M18 14.3 C19.9 15 21 17.2 21 20" })
                                        }
                                      ),
                                      /* @__PURE__ */ jsx("span", { style: { fontVariantNumeric: "tabular-nums" }, children: "24" })
                                    ]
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
                                position: "relative",
                                overflow: "hidden",
                                maskImage: "linear-gradient(to bottom, transparent, black 40px)"
                              },
                              children: /* @__PURE__ */ jsxs(
                                "div",
                                {
                                  style: {
                                    position: "absolute",
                                    left: 0,
                                    right: 0,
                                    bottom: 6,
                                    display: "flex",
                                    flexDirection: "column"
                                  },
                                  children: [
                                    HISTORY.map((h) => /* @__PURE__ */ jsx(
                                      Message,
                                      {
                                        person: h.person,
                                        time: h.time,
                                        pal,
                                        pad: PAD,
                                        children: h.text
                                      },
                                      h.time
                                    )),
                                    /* @__PURE__ */ jsx(Grow, { p: msgIn, children: /* @__PURE__ */ jsxs(
                                      "div",
                                      {
                                        style: {
                                          position: "relative",
                                          zIndex: 2,
                                          opacity: msgFade,
                                          transform: `translateY(${(1 - msgFade) * 16}px)`
                                        },
                                        children: [
                                          /* @__PURE__ */ jsxs(
                                            Message,
                                            {
                                              person: author,
                                              time: "10:30 AM",
                                              pal,
                                              pad: PAD,
                                              bg: hover > 0 ? withAlpha(
                                                pal.dark ? "#ffffff" : "#1e1c18",
                                                (pal.dark ? 0.035 : 0.03) * hover
                                              ) : void 0,
                                              children: [
                                                message,
                                                " ",
                                                /* @__PURE__ */ jsx("span", { style: { color: pal.link }, children: link.url }),
                                                /* @__PURE__ */ jsx(Grow, { p: unfurl, children: /* @__PURE__ */ jsx("div", { style: { opacity: unfurlFade, paddingTop: 10 }, children: /* @__PURE__ */ jsxs(
                                                  "div",
                                                  {
                                                    style: {
                                                      display: "flex",
                                                      flexDirection: tall ? "column" : "row",
                                                      gap: tall ? 10 : 16,
                                                      maxWidth: tall ? 420 : 620,
                                                      paddingLeft: 14,
                                                      boxShadow: `inset 3px 0 0 ${pal.rule}`
                                                    },
                                                    children: [
                                                      /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
                                                        /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: pal.muted }, children: link.site }),
                                                        /* @__PURE__ */ jsx(
                                                          "div",
                                                          {
                                                            style: {
                                                              fontSize: 16,
                                                              color: pal.link,
                                                              marginTop: 3,
                                                              lineHeight: "22px"
                                                            },
                                                            children: link.title
                                                          }
                                                        ),
                                                        tall ? null : /* @__PURE__ */ jsx(
                                                          "div",
                                                          {
                                                            style: {
                                                              fontSize: 15,
                                                              color: pal.text,
                                                              marginTop: 3,
                                                              lineHeight: "21px"
                                                            },
                                                            children: link.description
                                                          }
                                                        )
                                                      ] }),
                                                      /* @__PURE__ */ jsxs(
                                                        "div",
                                                        {
                                                          style: {
                                                            width: tall ? 300 : 192,
                                                            height: tall ? 158 : 101,
                                                            borderRadius: 10,
                                                            overflow: "hidden",
                                                            flexShrink: 0,
                                                            position: "relative",
                                                            background: "#05141f"
                                                          },
                                                          children: [
                                                            /* @__PURE__ */ jsx(
                                                              Img,
                                                              {
                                                                src: image ?? staticFile("hero.png"),
                                                                style: {
                                                                  width: "100%",
                                                                  height: "100%",
                                                                  objectFit: "cover",
                                                                  display: "block"
                                                                }
                                                              }
                                                            ),
                                                            /* @__PURE__ */ jsx(
                                                              "div",
                                                              {
                                                                style: {
                                                                  position: "absolute",
                                                                  inset: 0,
                                                                  borderRadius: 10,
                                                                  boxShadow: `inset 0 0 0 1px ${pal.outline}`
                                                                }
                                                              }
                                                            )
                                                          ]
                                                        }
                                                      )
                                                    ]
                                                  }
                                                ) }) }),
                                                /* @__PURE__ */ jsx(Grow, { p: rowIn, children: /* @__PURE__ */ jsxs(
                                                  "div",
                                                  {
                                                    style: {
                                                      display: "flex",
                                                      flexWrap: "wrap",
                                                      gap: 6,
                                                      paddingTop: 10,
                                                      alignItems: "center"
                                                    },
                                                    children: [
                                                      reactions.map((r, i) => {
                                                        const s = sp(popAt[i], CHIP);
                                                        const self = i === 0;
                                                        const start = popAt[i] + 4;
                                                        const v = interpolate(
                                                          frame,
                                                          [start, start + 62 + i * 3],
                                                          [1, r.count],
                                                          { ...CL, easing: LIGHT }
                                                        );
                                                        return /* @__PURE__ */ jsxs(
                                                          "div",
                                                          {
                                                            style: {
                                                              display: "inline-flex",
                                                              alignItems: "center",
                                                              gap: 6,
                                                              height: 30,
                                                              padding: "0 10px 0 8px",
                                                              borderRadius: 15,
                                                              boxSizing: "border-box",
                                                              background: self ? withAlpha(accent, pal.dark ? 0.2 : 0.09) : pal.pill,
                                                              boxShadow: self ? `inset 0 0 0 1px ${withAlpha(accent, 0.7)}` : void 0,
                                                              color: self ? pal.link : pal.text,
                                                              fontSize: 15,
                                                              transform: `scale(${s})`,
                                                              transformOrigin: "30% 60%"
                                                            },
                                                            children: [
                                                              /* @__PURE__ */ jsx(
                                                                "span",
                                                                {
                                                                  style: { fontSize: 16, lineHeight: "18px" },
                                                                  children: r.emoji
                                                                }
                                                              ),
                                                              /* @__PURE__ */ jsx(Count, { value: frame < start ? 1 : v })
                                                            ]
                                                          },
                                                          r.emoji
                                                        );
                                                      }),
                                                      /* @__PURE__ */ jsx(
                                                        "div",
                                                        {
                                                          style: {
                                                            height: 30,
                                                            width: 38,
                                                            borderRadius: 15,
                                                            background: pal.pill,
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            opacity: ease(
                                                              popAt[popAt.length - 1] + 4,
                                                              popAt[popAt.length - 1] + 14
                                                            )
                                                          },
                                                          children: ic(I.emoji, pal.muted, 17)
                                                        }
                                                      )
                                                    ]
                                                  }
                                                ) }),
                                                /* @__PURE__ */ jsx(Grow, { p: threadIn, children: /* @__PURE__ */ jsxs(
                                                  "div",
                                                  {
                                                    style: {
                                                      display: "flex",
                                                      alignItems: "center",
                                                      gap: 10,
                                                      paddingTop: 10,
                                                      fontSize: 15
                                                    },
                                                    children: [
                                                      /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 4 }, children: threadAvatars.map((p, i) => {
                                                        const s = sp(104 + i * 6, CHIP);
                                                        return /* @__PURE__ */ jsx(
                                                          "div",
                                                          {
                                                            style: {
                                                              width: 24 * clamp(s),
                                                              transform: `scale(${s})`
                                                            },
                                                            children: /* @__PURE__ */ jsx(Avatar, { person: p, size: 24 })
                                                          },
                                                          p.name
                                                        );
                                                      }) }),
                                                      /* @__PURE__ */ jsxs(
                                                        "span",
                                                        {
                                                          style: {
                                                            color: pal.link,
                                                            display: "inline-flex",
                                                            gap: 5
                                                          },
                                                          children: [
                                                            /* @__PURE__ */ jsx(
                                                              Count,
                                                              {
                                                                value: interpolate(
                                                                  frame,
                                                                  [104, 176],
                                                                  [1, replyCount],
                                                                  { ...CL, easing: LIGHT }
                                                                )
                                                              }
                                                            ),
                                                            "replies"
                                                          ]
                                                        }
                                                      ),
                                                      tall ? null : /* @__PURE__ */ jsx("span", { style: { color: pal.muted }, children: "Last reply just now" })
                                                    ]
                                                  }
                                                ) })
                                              ]
                                            }
                                          ),
                                          /* @__PURE__ */ jsxs(
                                            "div",
                                            {
                                              style: {
                                                position: "absolute",
                                                left: barX,
                                                top: -18,
                                                width: barW,
                                                height: 38,
                                                boxSizing: "border-box",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 2,
                                                padding: "0 5px",
                                                borderRadius: 10,
                                                background: pal.panel,
                                                boxShadow: pal.raised,
                                                opacity: frame >= 58 ? clamp(barIn) * barOut : 0,
                                                transform: `translateY(${(1 - barIn) * 6}px)`,
                                                fontSize: 15,
                                                color: pal.text
                                              },
                                              children: [
                                                [reactions[0]?.emoji ?? "🚀", "👀", "🙌"].map((e, i) => /* @__PURE__ */ jsx(
                                                  "div",
                                                  {
                                                    style: {
                                                      width: 30,
                                                      height: 30,
                                                      borderRadius: 7,
                                                      display: "flex",
                                                      alignItems: "center",
                                                      justifyContent: "center",
                                                      fontSize: 16,
                                                      background: i === 0 ? withAlpha(
                                                        pal.dark ? "#ffffff" : "#1e1c18",
                                                        0.07 * ease(68, 74)
                                                      ) : void 0
                                                    },
                                                    children: e
                                                  },
                                                  e
                                                )),
                                                /* @__PURE__ */ jsx(
                                                  "div",
                                                  {
                                                    style: {
                                                      width: 1,
                                                      height: 20,
                                                      background: pal.rule,
                                                      margin: "0 4px"
                                                    }
                                                  }
                                                ),
                                                /* @__PURE__ */ jsxs(
                                                  "div",
                                                  {
                                                    style: {
                                                      display: "flex",
                                                      alignItems: "center",
                                                      gap: 5,
                                                      padding: "0 6px"
                                                    },
                                                    children: [
                                                      ic(I.emoji, pal.muted, 16),
                                                      "React"
                                                    ]
                                                  }
                                                ),
                                                /* @__PURE__ */ jsxs(
                                                  "div",
                                                  {
                                                    style: {
                                                      display: "flex",
                                                      alignItems: "center",
                                                      gap: 5,
                                                      padding: "0 6px"
                                                    },
                                                    children: [
                                                      ic(I.reply, pal.muted, 16),
                                                      "Reply"
                                                    ]
                                                  }
                                                )
                                              ]
                                            }
                                          ),
                                          /* @__PURE__ */ jsx(
                                            "div",
                                            {
                                              style: {
                                                position: "absolute",
                                                left: cx,
                                                top: cy,
                                                opacity: cursorOpacity,
                                                zIndex: 5
                                              },
                                              children: /* @__PURE__ */ jsx(MacCursor, { press: clamp(press) })
                                            }
                                          )
                                        ]
                                      }
                                    ) }),
                                    replies.map((r, i) => {
                                      const p = sp(replyAt[i], MORPH, 14);
                                      const o = ease(replyAt[i], replyAt[i] + 10);
                                      return /* @__PURE__ */ jsx(Grow, { p, children: /* @__PURE__ */ jsx(
                                        "div",
                                        {
                                          style: {
                                            opacity: o,
                                            transform: `translateY(${(1 - o) * 12}px)`
                                          },
                                          children: /* @__PURE__ */ jsx(
                                            Message,
                                            {
                                              person: r.author,
                                              time: "10:31 AM",
                                              pal,
                                              pad: PAD,
                                              context: tall ? void 0 : `${message.slice(0, 18)}…`,
                                              children: r.text
                                            }
                                          )
                                        }
                                      ) }, r.text);
                                    })
                                  ]
                                }
                              )
                            }
                          ),
                          /* @__PURE__ */ jsxs("div", { style: { padding: `0 ${PAD}px 8px`, flexShrink: 0 }, children: [
                            /* @__PURE__ */ jsxs(
                              "div",
                              {
                                style: {
                                  borderRadius: 12,
                                  height: 52,
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 12,
                                  padding: "0 14px",
                                  boxSizing: "border-box",
                                  boxShadow: `inset 0 0 0 1px ${pal.rule}`
                                },
                                children: [
                                  ic(I.plus, pal.muted, 18),
                                  /* @__PURE__ */ jsxs("span", { style: { fontSize: 16, color: pal.muted, flex: 1 }, children: [
                                    "Message #",
                                    channel
                                  ] }),
                                  ic(I.send, pal.muted, 18)
                                ]
                              }
                            ),
                            /* @__PURE__ */ jsxs(
                              "div",
                              {
                                style: {
                                  height: 22,
                                  fontSize: 14,
                                  color: pal.muted,
                                  paddingTop: 4,
                                  opacity: typing
                                },
                                children: [
                                  /* @__PURE__ */ jsx("span", { style: { color: pal.text }, children: author.name }),
                                  " is typing…"
                                ]
                              }
                            )
                          ] })
                        ]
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
  ChannelReactions
};
