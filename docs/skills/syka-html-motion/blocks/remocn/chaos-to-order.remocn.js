/*
 * Chaos to Order: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/chaos-to-order
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Inter) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// fuente:Inter
import { cargarFuente } from "./isla/fuentes";
var loadFont = (estilo, opciones) => cargarFuente("Inter", estilo, opciones);
var fontFamily = loadFont().fontFamily;

// ../references/remocn/registry/remocn/chaos-to-order/index.tsx
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var { fontFamily: fontFamily2 } = loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"]
});
var DEFAULT_ITEMS = [
  "#launch-war-room",
  "Q4 roadmap v7 FINAL.xlsx",
  "Inbox",
  "Launch plan (draft 3)",
  "Pricing · Kitebase",
  "fix onboarding!!",
  "Payment failed",
  "who owns billing??",
  "Standup in 2 min",
  "14 new comments",
  "ship by Fri???",
  "Build #482 failed",
  "call Maya re: assets",
  "3 unread in #design"
];
var toast = (x, y, r, d, tint, app, sub, icon) => ({
  kind: "toast",
  x,
  y,
  w: 272,
  h: 62,
  r,
  d,
  tint,
  app,
  sub,
  icon
});
var sticky = (x, y, s, r, d, tint) => ({ kind: "sticky", x, y, w: s, h: s, r, d, tint });
var PIECES = [
  { kind: "chat", x: 318, y: 236, w: 400, h: 254, r: -5, d: -3 },
  { kind: "sheet", x: 930, y: 214, w: 360, h: 232, r: 4, d: 6 },
  { kind: "mail", x: 960, y: 505, w: 350, h: 240, r: -3.5, d: 11 },
  { kind: "doc", x: 560, y: 470, w: 280, h: 300, r: 3, d: 16 },
  { kind: "browser", x: 650, y: 200, w: 390, h: 244, r: -2.5, d: 20 },
  sticky(190, 520, 148, -8, 24, "#FCE38A"),
  toast(
    1060,
    88,
    4,
    27,
    "#E5484D",
    "Kitebase",
    "Card ending 4242 was declined",
    "alert"
  ),
  sticky(1135, 330, 136, 7, 30, "#F9C9DE"),
  toast(
    330,
    645,
    -3,
    32,
    "#3E63DD",
    "Calendar",
    "Product sync · Room 4B",
    "cal"
  ),
  toast(770, 650, 4, 34, "#8E4EC6", "Docs", "on Launch plan (draft 3)", "chat"),
  sticky(430, 104, 128, 9, 36, "#BFE3F7"),
  toast(150, 330, -6, 37.5, "#F76B15", "CI", "main · exited with code 1", "x"),
  sticky(820, 405, 136, -10, 39, "#C4EBCB"),
  toast(610, 340, 5, 40, "#30A46C", "Chat", "Priya, Leo and 1 other", "chat")
];
var PULL = 56;
var PULL_LEN = 18;
var WIN_IN = PULL + 10;
var WIN_W = 880;
var WIN_H = 530;
var clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
var HAIR = "1px solid rgba(0,0,0,0.07)";
var IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
var flex = (s = {}) => ({
  display: "flex",
  alignItems: "center",
  ...s
});
var clip = {
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis"
};
function Icon({
  d,
  size = 14,
  color = "currentColor",
  sw = 2
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: color,
      strokeWidth: sw,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      style: { flexShrink: 0 },
      children: /* @__PURE__ */ jsx("path", { d })
    }
  );
}
var I = {
  alert: "M12 8v5M12 16.5v.01",
  cal: "M5 6h14v13H5zM5 10h14M9 3.5v4M15 3.5v4",
  chat: "M5 5h14v10H11l-4 3.5V15H5z",
  x: "M8 8l8 8M16 8l-8 8",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  compose: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  filter: "M4 6h16M7 12h10M10 18h4",
  display: "M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6",
  chevron: "M7 10l5 5 5-5",
  inbox: "M3 13l2.5-8h13L21 13v6H3zM3 13h5l1.5 2.5h5L16 13h5",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5",
  box: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5",
  layers: "M3 8l9-5 9 5-9 5zM3 13l9 5 9-5",
  target: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  cycle: "M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5",
  hash: "M9 4L7 20M17 4l-2 16M4 9h16M3.5 15h16"
};
function Lights() {
  return /* @__PURE__ */ jsx("div", { style: flex({ gap: 6 }), children: ["#FF5F57", "#FEBC2E", "#28C840"].map((c) => /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        width: 10,
        height: 10,
        borderRadius: 5,
        background: c,
        boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.18)"
      }
    },
    c
  )) });
}
function Win({
  title,
  dark,
  children
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        borderRadius: 10,
        overflow: "hidden",
        background: dark ? "#1C1C1F" : "#fff",
        display: "flex",
        flexDirection: "column"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: flex({
              height: 28,
              flexShrink: 0,
              position: "relative",
              padding: "0 10px",
              background: dark ? "#232327" : "#F6F6F7",
              borderBottom: dark ? "1px solid rgba(255,255,255,0.06)" : HAIR
            }),
            children: [
              /* @__PURE__ */ jsx(Lights, {}),
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    ...clip,
                    position: "absolute",
                    left: 70,
                    right: 70,
                    textAlign: "center",
                    fontSize: 11.5,
                    fontWeight: 500,
                    color: dark ? "#C8C8CD" : "#52525B"
                  },
                  children: title
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { style: { flex: 1, position: "relative", overflow: "hidden" }, children })
      ]
    }
  );
}
function Avatar({
  name,
  color,
  size = 22,
  round = true
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: flex({
        width: size,
        height: size,
        borderRadius: round ? size / 2 : size * 0.25,
        background: color,
        color: "#fff",
        fontSize: size * 0.4,
        fontWeight: 600,
        justifyContent: "center",
        flexShrink: 0,
        letterSpacing: "0.01em"
      }),
      children: name
    }
  );
}
var PEOPLE = {
  MC: ["Maya Chen", "#D6409F"],
  LP: ["Leo Park", "#0090FF"],
  PR: ["Priya Raman", "#12A594"]
};
function Chat({ title, badge }) {
  const msgs = [
    ["MC", "11:42", "is the launch video locked?? need it for the deck"],
    ["LP", "11:43", "pricing page still says $19, design says $24"],
    ["PR", "11:43", "who has the latest logo files"]
  ];
  const chans = [
    ["general"],
    [title.replace(/^#/, ""), "on"],
    ["design", "3"],
    ["billing", "1"],
    ["random"]
  ];
  return /* @__PURE__ */ jsx(Win, { title: "Kitebase", dark: true, children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", height: "100%" }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          width: 40,
          background: "#141416",
          paddingTop: 10,
          display: "flex",
          justifyContent: "center"
        },
        children: /* @__PURE__ */ jsxs("div", { style: { position: "relative", height: 26 }, children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: flex({
                width: 26,
                height: 26,
                borderRadius: 7,
                background: "#EDEDEF",
                color: "#18181B",
                fontSize: 12,
                fontWeight: 700,
                justifyContent: "center"
              }),
              children: "K"
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: flex({
                position: "absolute",
                top: -6,
                right: -9,
                height: 16,
                padding: "0 5px",
                borderRadius: 8,
                background: "#E5484D",
                color: "#fff",
                fontSize: 9.5,
                fontWeight: 600,
                fontVariantNumeric: "tabular-nums",
                boxShadow: "0 0 0 2px #141416"
              }),
              children: badge
            }
          )
        ] })
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          width: 112,
          background: "#19191C",
          padding: "8px 6px",
          borderRight: "1px solid rgba(255,255,255,0.06)"
        },
        children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: flex({
                gap: 3,
                fontSize: 12,
                fontWeight: 600,
                color: "#F4F4F5",
                padding: "0 6px 8px"
              }),
              children: [
                "Kitebase ",
                /* @__PURE__ */ jsx(Icon, { d: I.chevron, size: 10, color: "#8B8B92" })
              ]
            }
          ),
          chans.map(([c, s]) => /* @__PURE__ */ jsxs(
            "div",
            {
              style: flex({
                gap: 5,
                height: 21,
                padding: "0 6px",
                borderRadius: 5,
                fontSize: 10.5,
                fontWeight: s ? 600 : 400,
                background: s === "on" ? "rgba(255,255,255,0.1)" : void 0,
                color: s ? "#F4F4F5" : "#8B8B92"
              }),
              children: [
                /* @__PURE__ */ jsx(Icon, { d: I.hash, size: 10, color: s ? "#C8C8CD" : "#6B6B72" }),
                /* @__PURE__ */ jsx("span", { style: { ...clip, flex: 1 }, children: c }),
                s && s !== "on" ? /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      fontSize: 9,
                      background: "#E5484D",
                      borderRadius: 6,
                      padding: "0 4px"
                    },
                    children: s
                  }
                ) : null
              ]
            },
            c
          ))
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0, background: "#1C1C1F" }, children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          style: flex({
            height: 30,
            padding: "0 12px",
            gap: 4,
            fontSize: 12,
            fontWeight: 600,
            color: "#F4F4F5",
            borderBottom: "1px solid rgba(255,255,255,0.06)"
          }),
          children: [
            /* @__PURE__ */ jsx(Icon, { d: I.hash, size: 11, color: "#C8C8CD" }),
            title.replace(/^#/, "")
          ]
        }
      ),
      /* @__PURE__ */ jsx("div", { style: { padding: "8px 12px", display: "grid", gap: 8 }, children: msgs.map(([who, t, text], i) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx(
          Avatar,
          {
            name: who,
            color: PEOPLE[who][1],
            size: 22,
            round: false
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              style: { fontSize: 11, fontWeight: 600, color: "#F4F4F5" },
              children: [
                PEOPLE[who][0],
                " ",
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    style: {
                      fontWeight: 400,
                      color: "#7C7C84",
                      fontSize: 9.5
                    },
                    children: t
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontSize: 10.5,
                color: "#C8C8CD",
                lineHeight: 1.4
              },
              children: text
            }
          ),
          i === 0 ? /* @__PURE__ */ jsx("div", { style: flex({ gap: 4, marginTop: 4 }), children: ["👀 4", "😬 2"].map((r, k) => /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                fontSize: 9.5,
                color: "#C8C8CD",
                padding: "1px 6px",
                borderRadius: 8,
                background: k === 0 ? "rgba(0,144,255,0.18)" : "rgba(255,255,255,0.06)",
                boxShadow: k === 0 ? "inset 0 0 0 1px rgba(0,144,255,0.5)" : "inset 0 0 0 1px rgba(255,255,255,0.08)",
                fontVariantNumeric: "tabular-nums"
              },
              children: r
            },
            r
          )) }) : null
        ] })
      ] }, who)) })
    ] })
  ] }) });
}
var STATUS = {
  Late: ["#FCE8E8", "#CE2C31"],
  Blocked: ["#FFF1D6", "#AB6400"],
  "Not started": ["#F0F0F2", "#60646C"],
  "??": ["#fff", "#18181B"]
};
function Sheet({ title }) {
  const widths = [24, 66, 52, 80, 54, 44];
  const rows = [
    ["", "A", "B", "C", "D", "E"],
    ["1", "Q4 goal", "Owner", "Status", "ETA", "Δ days"],
    ["2", "Launch", "Maya", "Late", "Oct 31", "−12"],
    ["3", "Pricing", "Leo", "??", "TBD", "#REF!"],
    ["4", "Docs", "Priya", "Blocked", "Nov 4", "−3"],
    ["5", "Video", "—", "Not started", "Nov 1", "−9"],
    ["6", "Billing", "?", "Late", "Oct 28", "−15"]
  ];
  return /* @__PURE__ */ jsxs(Win, { title, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: flex({
          gap: 8,
          height: 24,
          borderBottom: HAIR,
          padding: "0 8px",
          fontSize: 10.5,
          color: "#3F3F46"
        }),
        children: [
          /* @__PURE__ */ jsx("span", { style: { fontWeight: 600, width: 22 }, children: "C3" }),
          /* @__PURE__ */ jsx("span", { style: { color: "#A1A1AA", fontStyle: "italic" }, children: "fx" }),
          /* @__PURE__ */ jsx("span", { style: { ...clip, fontFamily: "monospace", fontSize: 10 }, children: "=VLOOKUP(B3, Owners!A:F, 7, FALSE)" })
        ]
      }
    ),
    rows.map((r, ri) => /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          display: "flex",
          height: 21,
          fontSize: 10.5,
          borderBottom: ri === 1 ? "1px solid #C9CBCF" : "1px solid #ECEDEF"
        },
        children: r.map((cell, ci) => {
          const head = ri === 0 || ci === 0;
          const err = cell === "#REF!";
          const st = ci === 3 && ri > 1 ? STATUS[cell] : void 0;
          return /* @__PURE__ */ jsx(
            "div",
            {
              style: flex({
                ...clip,
                width: widths[ci],
                flexShrink: 0,
                borderRight: "1px solid #ECEDEF",
                justifyContent: head ? "center" : "flex-start",
                padding: head ? 0 : "0 5px",
                background: head ? "#F6F6F7" : err ? "#FCE8E8" : "#fff",
                color: head ? "#80838D" : err || cell.startsWith("−") ? "#CE2C31" : "#1C2024",
                fontWeight: ri === 1 || err ? 600 : 400,
                fontVariantNumeric: "tabular-nums",
                outline: ri === 3 && ci === 3 ? "2px solid #1A73E8" : void 0,
                outlineOffset: -2
              }),
              children: st && cell !== "??" ? /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    background: st[0],
                    color: st[1],
                    borderRadius: 4,
                    padding: "1px 5px",
                    fontSize: 9.5,
                    fontWeight: 500
                  },
                  children: cell
                }
              ) : cell
            },
            ci
          );
        })
      },
      r[0] || "h"
    )),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: flex({
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 24,
          gap: 2,
          padding: "0 8px",
          background: "#F6F6F7",
          borderTop: HAIR,
          fontSize: 10,
          color: "#60646C"
        }),
        children: ["Q4", "Owners", "Sheet3 (old)"].map((t, i) => /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              padding: "3px 8px",
              borderRadius: 4,
              background: i === 0 ? "#fff" : void 0,
              color: i === 0 ? "#1A73E8" : void 0,
              fontWeight: i === 0 ? 600 : 400,
              boxShadow: i === 0 ? "0 0 0 1px rgba(0,0,0,0.06)" : void 0
            },
            children: t
          },
          t
        ))
      }
    )
  ] });
}
function Mail({ title, accent }) {
  const mails = [
    [
      "Kitebase Billing",
      "Action required: card declined",
      "Your payment of $4,280 could not be processed…",
      "9:12"
    ],
    [
      "Maya Chen",
      "Re: Re: Re: launch assets",
      "Sending again, the drive link expired…",
      "9:04"
    ],
    [
      "Orbitly",
      "You have 14 unread mentions",
      "Leo Park and 6 others mentioned you…",
      "8:51"
    ],
    [
      "Halcyon Legal",
      "Contract v3 (final) (2)",
      "Please countersign by end of day…",
      "8:30"
    ]
  ];
  return /* @__PURE__ */ jsxs(Win, { title, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: flex({
          height: 32,
          padding: "0 12px",
          gap: 6,
          borderBottom: HAIR
        }),
        children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 13, fontWeight: 600, color: "#18181B" }, children: title }),
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                fontSize: 10.5,
                color: "#8B8D98",
                fontVariantNumeric: "tabular-nums"
              },
              children: "214 unread"
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: flex({
                marginLeft: "auto",
                gap: 2,
                fontSize: 10,
                color: "#60646C"
              }),
              children: ["Important", "Other"].map((t, i) => /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    padding: "2px 7px",
                    borderRadius: 5,
                    background: i === 0 ? "#F0F0F2" : void 0,
                    color: i === 0 ? "#18181B" : void 0,
                    fontWeight: 500
                  },
                  children: t
                },
                t
              ))
            }
          )
        ]
      }
    ),
    mails.map(([from, subj, prev, time], i) => /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          display: "flex",
          gap: 8,
          padding: "7px 12px 7px 8px",
          borderBottom: "1px solid #F2F2F4",
          background: i === 0 ? `${accent}12` : "#fff",
          boxShadow: i === 0 ? `inset 2px 0 0 ${accent}` : void 0
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 6,
                height: 6,
                borderRadius: 3,
                background: i < 3 ? accent : "transparent",
                marginTop: 5,
                flexShrink: 0
              }
            }
          ),
          /* @__PURE__ */ jsxs("div", { style: { minWidth: 0, flex: 1, lineHeight: 1.35 }, children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                style: flex({
                  justifyContent: "space-between",
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: "#18181B"
                }),
                children: [
                  /* @__PURE__ */ jsx("span", { children: from }),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        fontWeight: 400,
                        color: "#8B8D98",
                        fontSize: 10,
                        fontVariantNumeric: "tabular-nums"
                      },
                      children: time
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "div",
              {
                style: {
                  ...clip,
                  fontSize: 10.5,
                  color: "#27272A",
                  fontWeight: 500
                },
                children: subj
              }
            ),
            /* @__PURE__ */ jsx("div", { style: { ...clip, fontSize: 10.5, color: "#8B8D98" }, children: prev })
          ] })
        ]
      },
      subj
    ))
  ] });
}
function Doc({ title }) {
  const todo = [
    "Who signs off on the video?",
    "Is the waitlist email ready?",
    "Final price: $19 or $24"
  ];
  return /* @__PURE__ */ jsxs(Win, { title, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: flex({
          height: 26,
          padding: "0 12px",
          gap: 4,
          fontSize: 9.5,
          color: "#80838D"
        }),
        children: [
          /* @__PURE__ */ jsx("span", { children: "Kitebase" }),
          "/",
          /* @__PURE__ */ jsx("span", { children: "Launch" }),
          "/",
          /* @__PURE__ */ jsx("span", { style: { color: "#3F3F46" }, children: "Launch plan" }),
          /* @__PURE__ */ jsx("span", { style: { marginLeft: "auto" }, children: "Edited 3m ago" })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          padding: "8px 20px",
          fontSize: 10.5,
          lineHeight: 1.5,
          color: "#37352F"
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontSize: 20,
                fontWeight: 700,
                color: "#18181B",
                letterSpacing: "-0.02em",
                marginBottom: 8
              },
              children: "Launch plan"
            }
          ),
          [
            ["Owner", "Empty"],
            ["Launch", "Nov 1 → Nov 8?"]
          ].map(([k, v]) => /* @__PURE__ */ jsxs("div", { style: flex({ gap: 10, fontSize: 10, height: 18 }), children: [
            /* @__PURE__ */ jsx("span", { style: { width: 44, color: "#80838D" }, children: k }),
            /* @__PURE__ */ jsx("span", { style: { color: v === "Empty" ? "#B4B4BB" : "#37352F" }, children: v })
          ] }, k)),
          /* @__PURE__ */ jsxs("p", { style: { margin: "8px 0 6px", textWrap: "pretty" }, children: [
            "Ship the new editor on",
            " ",
            /* @__PURE__ */ jsx(
              "span",
              {
                style: { background: "#FBF3DB", boxShadow: "0 1.5px 0 #F5C842" },
                children: "Nov 1 (or Nov 8?)"
              }
            ),
            " ",
            "with a 60s launch video, a blog post and a pricing update."
          ] }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontWeight: 600,
                fontSize: 12,
                color: "#18181B",
                margin: "10px 0 4px"
              },
              children: "Open questions"
            }
          ),
          todo.map((t) => /* @__PURE__ */ jsxs("div", { style: flex({ gap: 7, height: 19 }), children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  width: 10,
                  height: 10,
                  borderRadius: 2.5,
                  boxShadow: "inset 0 0 0 1.25px #A1A1AA"
                }
              }
            ),
            t
          ] }, t))
        ]
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          right: 10,
          top: 112,
          width: 104,
          padding: "7px 8px",
          borderRadius: 8,
          background: "#fff",
          fontSize: 9.5,
          lineHeight: 1.35,
          color: "#37352F",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.06), 0 4px 12px -2px rgba(0,0,0,0.12)"
        },
        children: [
          /* @__PURE__ */ jsxs("div", { style: flex({ gap: 5, marginBottom: 3, fontWeight: 600 }), children: [
            /* @__PURE__ */ jsx(Avatar, { name: "MC", color: PEOPLE.MC[1], size: 14 }),
            " Maya"
          ] }),
          "which date is it???"
        ]
      }
    )
  ] });
}
function Browser({ title }) {
  const tabs = [title, "Roadmap", "Q4 OKRs", "Inbox (214)", "Figma", "Docs"];
  const fav = [
    "#0090FF",
    "#F5A524",
    "#30A46C",
    "#E5484D",
    "#8E4EC6",
    "#60646C"
  ];
  const plans = [
    ["Starter", "$0", "Get started"],
    ["Pro", "$24", "Upgrade"],
    ["Team", "$59", "Contact sales"]
  ];
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        borderRadius: 10,
        overflow: "hidden",
        background: "#fff"
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              height: 32,
              background: "#E3E5E8",
              display: "flex",
              alignItems: "flex-end",
              padding: "0 8px",
              gap: 1
            },
            children: [
              /* @__PURE__ */ jsx("div", { style: { alignSelf: "center", marginRight: 8 }, children: /* @__PURE__ */ jsx(Lights, {}) }),
              tabs.map((t, i) => /* @__PURE__ */ jsxs(
                "div",
                {
                  style: flex({
                    flex: 1,
                    minWidth: 0,
                    height: 25,
                    borderRadius: "7px 7px 0 0",
                    background: i === 0 ? "#fff" : "transparent",
                    gap: 5,
                    padding: "0 7px",
                    fontSize: 9.5,
                    color: i === 0 ? "#1C2024" : "#60646C"
                  }),
                  children: [
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          width: 9,
                          height: 9,
                          borderRadius: 2.5,
                          background: fav[i],
                          flexShrink: 0
                        }
                      }
                    ),
                    /* @__PURE__ */ jsx("span", { style: clip, children: t })
                  ]
                },
                t
              ))
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { style: flex({ height: 28, padding: "0 10px", borderBottom: HAIR }), children: /* @__PURE__ */ jsxs(
          "div",
          {
            style: flex({
              flex: 1,
              height: 19,
              borderRadius: 10,
              background: "#F0F1F3",
              fontSize: 9.5,
              color: "#60646C",
              padding: "0 10px"
            }),
            children: [
              "kitebase.com/",
              /* @__PURE__ */ jsx("span", { style: { color: "#1C2024" }, children: "pricing" })
            ]
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { style: { padding: "14px 16px" }, children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                fontSize: 15,
                fontWeight: 600,
                color: "#111113",
                letterSpacing: "-0.02em",
                textAlign: "center"
              },
              children: "Simple pricing for growing teams"
            }
          ),
          /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 8, marginTop: 12 }, children: plans.map(([n, p, cta], i) => /* @__PURE__ */ jsxs(
            "div",
            {
              style: {
                flex: 1,
                borderRadius: 8,
                padding: 8,
                boxShadow: i === 1 ? "0 0 0 1.5px #111113" : "0 0 0 1px rgba(0,0,0,0.08)"
              },
              children: [
                /* @__PURE__ */ jsx("div", { style: { fontSize: 9.5, color: "#60646C", fontWeight: 500 }, children: n }),
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: {
                      fontSize: 18,
                      fontWeight: 600,
                      color: "#111113",
                      letterSpacing: "-0.02em",
                      fontVariantNumeric: "tabular-nums"
                    },
                    children: [
                      p,
                      /* @__PURE__ */ jsxs(
                        "span",
                        {
                          style: {
                            fontSize: 9,
                            color: "#8B8D98",
                            fontWeight: 400,
                            letterSpacing: 0
                          },
                          children: [
                            " ",
                            "/mo"
                          ]
                        }
                      )
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: flex({
                      justifyContent: "center",
                      height: 20,
                      borderRadius: 5,
                      marginTop: 8,
                      fontSize: 9,
                      fontWeight: 500,
                      background: i === 1 ? "#111113" : "#fff",
                      color: i === 1 ? "#fff" : "#1C2024",
                      boxShadow: i === 1 ? void 0 : "0 0 0 1px rgba(0,0,0,0.1)"
                    }),
                    children: cta
                  }
                )
              ]
            },
            n
          )) })
        ] })
      ]
    }
  );
}
function Sticky({ text, tint }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        position: "relative",
        background: `linear-gradient(172deg, ${tint} 60%, color-mix(in srgb, ${tint} 88%, #000))`,
        padding: "22px 14px 12px",
        boxSizing: "border-box",
        fontSize: 16,
        fontWeight: 600,
        lineHeight: 1.2,
        color: "#3B2F12",
        letterSpacing: "-0.01em",
        textWrap: "balance"
      },
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              top: -8,
              left: "30%",
              width: "40%",
              height: 18,
              background: "rgba(255,255,255,0.5)",
              transform: "rotate(-3deg)",
              boxShadow: "0 1px 2px rgba(0,0,0,0.06)"
            }
          }
        ),
        text
      ]
    }
  );
}
function Toast({ text, p }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: flex({
        width: "100%",
        height: "100%",
        borderRadius: 16,
        background: "rgba(246,246,247,0.97)",
        gap: 10,
        padding: "0 12px",
        boxSizing: "border-box"
      }),
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: flex({
              width: 32,
              height: 32,
              borderRadius: 8,
              background: p.tint,
              flexShrink: 0,
              justifyContent: "center",
              boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.12)"
            }),
            children: /* @__PURE__ */ jsx(Icon, { d: I[p.icon ?? "alert"], size: 17, color: "#fff", sw: 2.25 })
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { minWidth: 0, flex: 1, lineHeight: 1.3 }, children: [
          /* @__PURE__ */ jsxs("div", { style: flex({ justifyContent: "space-between", gap: 6 }), children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  ...clip,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: "#18181B"
                },
                children: text
              }
            ),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 10.5, color: "#8B8D98", flexShrink: 0 }, children: "now" })
          ] }),
          /* @__PURE__ */ jsx("div", { style: { ...clip, fontSize: 11.5, color: "#52525B" }, children: p.sub })
        ] })
      ]
    }
  );
}
var ISSUES = [
  {
    group: "In Progress",
    rows: [
      [
        "REM-214",
        "Spring presets for page transitions",
        "Feature",
        "#8E4EC6",
        "MC",
        "Oct 24",
        3
      ],
      [
        "REM-209",
        "Grouped stack for notification avalanche",
        "Motion",
        "",
        "LP",
        "Oct 23",
        2
      ],
      [
        "REM-198",
        "Fix flicker on 1920×1080 renders",
        "Bug",
        "#E5484D",
        "PR",
        "Oct 22",
        4
      ]
    ]
  },
  {
    group: "Todo",
    rows: [
      [
        "REM-221",
        "Launch video: hook beat",
        "Launch",
        "#F76B15",
        "MC",
        "Oct 28",
        3
      ],
      [
        "REM-217",
        "Document phone-scroll props",
        "Docs",
        "#12A594",
        "LP",
        "Oct 29",
        0
      ],
      [
        "REM-203",
        "Audit easing curves across templates",
        "Motion",
        "",
        "PR",
        "Nov 1",
        2
      ],
      [
        "REM-190",
        "Add JetBrains Mono to code blocks",
        "Feature",
        "#8E4EC6",
        "MC",
        "Nov 3",
        1
      ]
    ]
  },
  {
    group: "Backlog",
    count: 12,
    rows: [
      [
        "REM-188",
        "Explore WebGL gradient backgrounds",
        "Research",
        "#8B8D98",
        "LP",
        "Nov 12",
        0
      ],
      [
        "REM-176",
        "Right-to-left support for captions",
        "Feature",
        "#8E4EC6",
        "PR",
        "Nov 14",
        1
      ]
    ]
  }
];
function StatusIcon({ group, c }) {
  if (group === "In Progress")
    return /* @__PURE__ */ jsxs("svg", { width: "14", height: "14", viewBox: "0 0 14 14", style: { flexShrink: 0 }, children: [
      /* @__PURE__ */ jsx(
        "circle",
        {
          cx: "7",
          cy: "7",
          r: "5.5",
          fill: "none",
          stroke: "#F0B100",
          strokeWidth: "1.5"
        }
      ),
      /* @__PURE__ */ jsx("path", { d: "M7 4a3 3 0 0 1 0 6z", fill: "#F0B100" })
    ] });
  return /* @__PURE__ */ jsx("svg", { width: "14", height: "14", viewBox: "0 0 14 14", style: { flexShrink: 0 }, children: /* @__PURE__ */ jsx(
    "circle",
    {
      cx: "7",
      cy: "7",
      r: "5.5",
      fill: "none",
      stroke: c,
      strokeWidth: "1.5",
      strokeDasharray: group === "Backlog" ? "1.4 1.6" : void 0
    }
  ) });
}
function Priority({
  level,
  on,
  off
}) {
  return /* @__PURE__ */ jsx("svg", { width: "14", height: "14", viewBox: "0 0 14 14", style: { flexShrink: 0 }, children: level === 4 ? /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "1", y: "1", width: "12", height: "12", rx: "3", fill: "#F76B15" }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M7 4v3.6M7 9.6v.2",
        stroke: "#fff",
        strokeWidth: "1.6",
        strokeLinecap: "round"
      }
    )
  ] }) : level === 0 ? [3, 7, 11].map((x) => /* @__PURE__ */ jsx("circle", { cx: x, cy: "7", r: "1", fill: off }, x)) : [0, 1, 2].map((b) => /* @__PURE__ */ jsx(
    "rect",
    {
      x: 1.5 + b * 4,
      y: 9 - b * 3,
      width: 3,
      height: 3.5 + b * 3,
      rx: 0.8,
      fill: b < level ? on : off
    },
    b
  )) });
}
function palette(dark) {
  return dark ? {
    bg: "#141416",
    side: "#0E0E10",
    text: "#EDEDEF",
    muted: "#8B8D98",
    faint: "#3A3A40",
    hair: "rgba(255,255,255,0.06)",
    group: "#1B1B1F",
    active: "rgba(255,255,255,0.07)",
    chip: "rgba(255,255,255,0.08)"
  } : {
    bg: "#FFFFFF",
    side: "#F8F8F9",
    text: "#1C2024",
    muted: "#80838D",
    faint: "#D0D1D6",
    hair: "rgba(0,0,0,0.07)",
    group: "#F7F7F8",
    active: "rgba(0,0,0,0.05)",
    chip: "rgba(0,0,0,0.05)"
  };
}
function IssuesWindow({
  accent,
  f,
  fps,
  dark
}) {
  const p = palette(dark);
  let n = 0;
  const rowIn = () => {
    const s = spring({
      frame: f - WIN_IN - 3 - n++ * 1.3,
      fps,
      config: { damping: 30, stiffness: 260 }
    });
    return { opacity: s, transform: `translateY(${(1 - s) * 6}px)` };
  };
  const nav = (label, icon, active = false, indent = 0, badge) => /* @__PURE__ */ jsxs(
    "div",
    {
      style: flex({
        gap: 8,
        height: 27,
        padding: `0 8px 0 ${8 + indent}px`,
        borderRadius: 6,
        background: active ? p.active : void 0,
        fontSize: 12.5,
        fontWeight: 500,
        color: active ? p.text : dark ? "#C8C8CD" : "#3F3F46"
      }),
      children: [
        /* @__PURE__ */ jsx(Icon, { d: icon, size: 14, color: active ? p.text : p.muted }),
        /* @__PURE__ */ jsx("span", { style: { flex: 1 }, children: label }),
        badge ? /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: p.muted }, children: badge }) : null
      ]
    },
    label + indent
  );
  const section = (t) => /* @__PURE__ */ jsxs(
    "div",
    {
      style: flex({
        gap: 3,
        fontSize: 11.5,
        color: p.muted,
        fontWeight: 500,
        padding: "14px 8px 4px"
      }),
      children: [
        t,
        " ",
        /* @__PURE__ */ jsx(Icon, { d: I.chevron, size: 10, color: p.muted })
      ]
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        width: WIN_W,
        height: WIN_H,
        display: "flex",
        fontSize: 13,
        color: p.text,
        background: p.bg
      },
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              width: 204,
              background: p.side,
              borderRight: `1px solid ${p.hair}`,
              padding: "12px 8px",
              display: "flex",
              flexDirection: "column",
              gap: 1
            },
            children: [
              /* @__PURE__ */ jsx("div", { style: { padding: "0 6px 14px" }, children: /* @__PURE__ */ jsx(Lights, {}) }),
              /* @__PURE__ */ jsxs("div", { style: flex({ gap: 8, padding: "0 6px 10px" }), children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    style: flex({
                      width: 20,
                      height: 20,
                      borderRadius: 5,
                      background: accent,
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 600,
                      justifyContent: "center"
                    }),
                    children: "r"
                  }
                ),
                /* @__PURE__ */ jsx("span", { style: { fontWeight: 600, fontSize: 13 }, children: "remocn" }),
                /* @__PURE__ */ jsx(Icon, { d: I.chevron, size: 10, color: p.muted }),
                /* @__PURE__ */ jsxs("div", { style: flex({ marginLeft: "auto", gap: 10 }), children: [
                  /* @__PURE__ */ jsx(Icon, { d: I.search, size: 14, color: p.muted }),
                  /* @__PURE__ */ jsx(Icon, { d: I.compose, size: 14, color: p.muted })
                ] })
              ] }),
              nav("Inbox", I.inbox, false, 0, "3"),
              nav("My issues", I.user),
              section("Workspace"),
              nav("Projects", I.box),
              nav("Views", I.layers),
              section("Your teams"),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: flex({
                    gap: 8,
                    height: 27,
                    padding: "0 8px",
                    fontSize: 12.5,
                    fontWeight: 500
                  }),
                  children: [
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: flex({
                          width: 14,
                          height: 14,
                          borderRadius: 4,
                          background: "#12A594",
                          color: "#fff",
                          fontSize: 8,
                          fontWeight: 700,
                          justifyContent: "center"
                        }),
                        children: "E"
                      }
                    ),
                    "Engine"
                  ]
                }
              ),
              nav("Issues", I.target, true, 14),
              nav("Cycles", I.cycle, false, 14),
              nav("Projects", I.box, false, 14)
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column"
            },
            children: [
              /* @__PURE__ */ jsxs(
                "div",
                {
                  style: flex({
                    height: 44,
                    padding: "0 14px",
                    gap: 4,
                    borderBottom: `1px solid ${p.hair}`
                  }),
                  children: [
                    ["All issues", "Active", "Backlog"].map((t, i) => /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: {
                          padding: "4px 10px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 500,
                          background: i === 1 ? p.chip : void 0,
                          boxShadow: i === 1 ? `inset 0 0 0 1px ${p.hair}` : void 0,
                          color: i === 1 ? p.text : p.muted
                        },
                        children: t
                      },
                      t
                    )),
                    /* @__PURE__ */ jsx("div", { style: flex({ marginLeft: "auto", gap: 6 }), children: [I.filter, I.display].map((d) => /* @__PURE__ */ jsx(
                      "div",
                      {
                        style: flex({
                          width: 26,
                          height: 26,
                          borderRadius: 6,
                          justifyContent: "center",
                          boxShadow: `inset 0 0 0 1px ${p.hair}`
                        }),
                        children: /* @__PURE__ */ jsx(Icon, { d, size: 14, color: p.muted })
                      },
                      d
                    )) })
                  ]
                }
              ),
              ISSUES.map((g) => /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: flex({
                      ...rowIn(),
                      height: 36,
                      background: p.group,
                      gap: 8,
                      padding: "0 18px",
                      borderBottom: `1px solid ${p.hair}`
                    }),
                    children: [
                      /* @__PURE__ */ jsx(StatusIcon, { group: g.group, c: p.muted }),
                      /* @__PURE__ */ jsx("span", { style: { fontWeight: 500, fontSize: 12.5 }, children: g.group }),
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          style: {
                            color: p.muted,
                            fontSize: 12,
                            fontVariantNumeric: "tabular-nums"
                          },
                          children: g.count ?? g.rows.length
                        }
                      )
                    ]
                  }
                ),
                g.rows.map(([id, title, label, lc, who, date, pri]) => /* @__PURE__ */ jsxs(
                  "div",
                  {
                    style: flex({
                      ...rowIn(),
                      height: 40,
                      gap: 10,
                      padding: "0 18px",
                      borderBottom: `1px solid ${p.hair}`
                    }),
                    children: [
                      /* @__PURE__ */ jsx(Priority, { level: pri, on: p.muted, off: p.faint }),
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          style: {
                            color: p.muted,
                            fontSize: 12,
                            width: 58,
                            fontVariantNumeric: "tabular-nums"
                          },
                          children: id
                        }
                      ),
                      /* @__PURE__ */ jsx(StatusIcon, { group: g.group, c: p.muted }),
                      /* @__PURE__ */ jsx("span", { style: { ...clip, fontWeight: 500, flex: 1 }, children: title }),
                      /* @__PURE__ */ jsxs(
                        "span",
                        {
                          style: flex({
                            gap: 5,
                            borderRadius: 999,
                            padding: "2px 9px",
                            fontSize: 11.5,
                            color: dark ? "#C8C8CD" : "#52525B",
                            boxShadow: `inset 0 0 0 1px ${dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`
                          }),
                          children: [
                            /* @__PURE__ */ jsx(
                              "span",
                              {
                                style: {
                                  width: 7,
                                  height: 7,
                                  borderRadius: 4,
                                  background: lc || accent
                                }
                              }
                            ),
                            label
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsx(Avatar, { name: who, color: PEOPLE[who][1], size: 20 }),
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          style: {
                            color: p.muted,
                            fontSize: 12,
                            width: 44,
                            textAlign: "right",
                            fontVariantNumeric: "tabular-nums"
                          },
                          children: date
                        }
                      )
                    ]
                  },
                  id
                ))
              ] }, g.group))
            ]
          }
        )
      ]
    }
  );
}
function ChaosToOrder({
  items = DEFAULT_ITEMS,
  children,
  accent = "#3B5BFD",
  speed = 1,
  theme = "dark"
}) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const f = frame * speed;
  const dark = theme === "dark";
  const u = Math.min(width / 1280, height / 720);
  const label = (i) => items[i] ?? DEFAULT_ITEMS[i];
  const unread = Math.round(
    2 + 110 * interpolate(f, [6, PULL - 4], [0, 1], clamp) ** 2.2
  );
  const badge = unread > 99 ? "99+" : String(unread);
  const cam = interpolate(f, [0, PULL, PULL + PULL_LEN + 10], [1, 1.04, 1], {
    ...clamp,
    easing: IN_OUT
  });
  const win = spring({
    frame: f - WIN_IN,
    fps,
    config: { damping: 200, stiffness: 170 }
  });
  const pieces = PIECES.map((p, i) => {
    const drop = spring({
      frame: f - p.d,
      fps,
      config: { damping: 14, stiffness: 200, mass: 0.8 }
    });
    const order = Math.hypot(p.x - 640, p.y - 360) / 700;
    const start = PULL + (1 - order) * 5;
    const pull = interpolate(f, [start, start + PULL_LEN], [0, 1], {
      ...clamp,
      easing: IN_OUT
    });
    const x = interpolate(pull, [0, 1], [p.x, 640]);
    const y = interpolate(pull, [0, 1], [p.y, 360]);
    const rot = interpolate(
      pull,
      [0, 1],
      [p.r + (1 - drop) * (p.r > 0 ? 8 : -8), 0]
    );
    const scale = interpolate(drop, [0, 1], [1.25, 1]) * interpolate(pull, [0, 1], [1, 0.5]);
    const opacity = interpolate(drop, [0, 0.3], [0, 1], clamp) * interpolate(pull, [0.3, 0.7], [1, 0], clamp);
    const lift = 1 - drop;
    const a = dark ? 0.5 : 0.16;
    let body;
    if (p.kind === "chat") body = /* @__PURE__ */ jsx(Chat, { title: label(i), badge });
    else if (p.kind === "sheet") body = /* @__PURE__ */ jsx(Sheet, { title: label(i) });
    else if (p.kind === "mail")
      body = /* @__PURE__ */ jsx(Mail, { title: label(i), accent });
    else if (p.kind === "doc") body = /* @__PURE__ */ jsx(Doc, { title: label(i) });
    else if (p.kind === "browser") body = /* @__PURE__ */ jsx(Browser, { title: label(i) });
    else if (p.kind === "sticky")
      body = /* @__PURE__ */ jsx(Sticky, { text: label(i), tint: p.tint ?? "#FCE38A" });
    else body = /* @__PURE__ */ jsx(Toast, { text: label(i), p });
    return /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: x - p.w / 2,
          top: y - p.h / 2,
          width: p.w,
          height: p.h,
          opacity,
          filter: pull > 0.25 ? `blur(${interpolate(pull, [0.25, 0.7], [0, 4], clamp)}px)` : void 0,
          transform: `rotate(${rot}deg) scale(${scale})`,
          boxShadow: `0 0 0 1px rgba(0,0,0,${dark ? 0.4 : 0.06}), 0 ${2 + lift * 30}px ${6 + lift * 40}px -2px rgba(0,0,0,${a * 0.6}), 0 ${16 + lift * 30}px ${40 + lift * 40}px -12px rgba(0,0,0,${a})`,
          borderRadius: p.kind === "sticky" ? 2 : p.kind === "toast" ? 16 : 10
        },
        children: body
      },
      i
    );
  });
  return /* @__PURE__ */ jsxs(
    AbsoluteFill,
    {
      style: {
        fontFamily: fontFamily2,
        background: dark ? "#09090B" : "#F1F1F3",
        overflow: "hidden",
        WebkitFontSmoothing: "antialiased"
      },
      children: [
        /* @__PURE__ */ jsx(
          AbsoluteFill,
          {
            style: {
              backgroundImage: `radial-gradient(${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)"} 1px, transparent 1px)`,
              backgroundSize: `${22 * u}px ${22 * u}px`,
              maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)"
            }
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: (width - 1280 * u) / 2,
              top: (height - 720 * u) / 2,
              width: 1280,
              height: 720,
              transform: `scale(${u * cam})`,
              transformOrigin: "640px 360px"
            },
            children: [
              /* @__PURE__ */ jsx(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: 640 - WIN_W / 2,
                    top: 360 - WIN_H / 2,
                    width: WIN_W,
                    height: WIN_H,
                    borderRadius: 14,
                    overflow: "hidden",
                    background: dark ? "#141416" : "#fff",
                    opacity: interpolate(win, [0, 0.35], [0, 1], clamp),
                    transform: `translateY(${(1 - win) * 14}px) scale(${interpolate(win, [0, 1], [0.94, 1])})`,
                    boxShadow: dark ? "0 0 0 1px rgba(255,255,255,0.09), 0 24px 64px -12px rgba(0,0,0,0.7)" : "0 0 0 1px rgba(0,0,0,0.06), 0 2px 4px rgba(0,0,0,0.04), 0 24px 64px -16px rgba(16,16,24,0.22)"
                  },
                  children: children ?? /* @__PURE__ */ jsx(IssuesWindow, { accent, f, fps, dark })
                }
              ),
              f < PULL + PULL_LEN + 6 ? pieces : null
            ]
          }
        )
      ]
    }
  );
}
export {
  ChaosToOrder
};
