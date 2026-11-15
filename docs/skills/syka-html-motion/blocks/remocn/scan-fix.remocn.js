/*
 * Scan Fix: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/scan-fix
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/scan-fix/index.tsx
import { AbsoluteFill } from "./isla/cuadros";

// ../references/remocn/registry/remocn/audit-core/index.tsx
import {
  createContext,
  useContext
} from "react";
import { Easing, interpolate, useCurrentFrame } from "./isla/cuadros";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var AuditSpeed = createContext(1);
function AuditClock({
  speed,
  children
}) {
  return /* @__PURE__ */ jsx(AuditSpeed.Provider, { value: speed, children });
}
function useAuditFrame() {
  return useCurrentFrame() * useContext(AuditSpeed);
}
var FONT = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
var MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
var C = {
  stage: "#EDEDEF",
  window: "#FFFFFF",
  ink: "#0E121B",
  sub: "#525866",
  soft: "#99A0AE",
  stroke: "#E1E4EA",
  weak: "#F5F7FA",
  primary: "#7D52F4",
  success: "#1FC16B",
  successBg: "#E0FAEC",
  warning: "#FA7319",
  warningBg: "#FFF1EB",
  error: "#FB3748",
  errorBg: "#FFEBEC",
  blue: "#335CFF",
  blueBg: "#EBF1FF",
  orangeBg: "#FFF3EB",
  purpleBg: "#EFEBFF"
};
var WIN = { x: 80, y: 64, w: 1120, h: 616 };
var SIDE_W = 216;
var HEADER_H = 56;
var MAIN_X = WIN.x + SIDE_W;
var MAIN_R = WIN.x + WIN.w;
var CARDS = [
  {
    title: "Weekly team meeting",
    time: "3:00 – 4:30 PM",
    status: "Today",
    action: "Join meeting",
    dot: C.success,
    bg: C.successBg
  },
  {
    title: "Product launch event",
    time: "11:00 AM – 12:30 PM",
    status: "2 conflicts",
    action: "Review",
    dot: C.warning,
    bg: C.warningBg
  },
  {
    title: "Team building workshop",
    time: "10:00 AM – 1:00 PM",
    status: "Canceled",
    action: "Fri, Nov 6",
    dot: C.error,
    bg: C.errorBg
  },
  {
    title: "Marketing campaign",
    time: "2:30 – 4:00 PM",
    status: "In 3 days",
    action: "Thu, Nov 5",
    dot: C.soft,
    bg: C.weak
  }
];
var TABS = [
  { label: "All scheduled", count: "15" },
  { label: "Meetings", count: "12" },
  { label: "Events", count: "3" },
  { label: "Conflicted", count: "2" },
  { label: "Canceled", count: "1" }
];
var DAYS = ["Mon 2", "Tue 3", "Wed 4", "Thu 5", "Fri 6"];
var HOURS = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM"];
var EVENTS = [
  { day: 0, from: 0, to: 0.5, title: "Brainstorming session", tone: "gray" },
  { day: 0, from: 0.55, to: 1.05, title: "Bi-weekly sync", tone: "gray" },
  { day: 1, from: 0, to: 0.45, title: "Project review", tone: "blue" },
  { day: 1, from: 1.05, to: 2.6, title: "Sales team training", tone: "blue" },
  { day: 2, from: 0.5, to: 1, title: "Marketing strategy", tone: "blue" },
  { day: 2, from: 2.6, to: 3.6, title: "Interview: frontend", tone: "purple" },
  { day: 3, from: 0, to: 1, title: "Customer feedback", tone: "blue" },
  { day: 3, from: 2.2, to: 3.4, title: "Product launch", tone: "orange" },
  { day: 0, from: 2.5, to: 3.7, title: "Workshop: design", tone: "orange" },
  { day: 4, from: 1.1, to: 3.7, title: "Team building", tone: "gray" }
];
var TONES = {
  gray: { bg: C.weak, ink: C.sub },
  blue: { bg: C.blueBg, ink: "#2547D0" },
  purple: { bg: C.purpleBg, ink: "#5B3CC4" },
  orange: { bg: C.orangeBg, ink: "#C2540A" }
};
function demoLayout(v) {
  const pad = v === 2 ? 24 : 20;
  const gap = v === 2 ? 16 : 10;
  const cardPad = v === 2 ? 16 : 12;
  const radius = v === 2 ? 12 : 6;
  const contentX = MAIN_X + pad;
  const contentW = MAIN_R - pad - contentX;
  const header = { x: MAIN_X, y: WIN.y, w: MAIN_R - MAIN_X, h: HEADER_H };
  const button = {
    x: MAIN_R - pad - 128,
    y: WIN.y + 12,
    w: 128,
    h: v === 2 ? 32 : 34
  };
  const tabsY = WIN.y + HEADER_H + (v === 2 ? 16 : 12);
  let tabX = contentX;
  const tabs = TABS.map((tab, i) => {
    const w = 46 + tab.label.length * 7.4 + (i === 0 ? 26 : 0);
    const rect = { x: tabX, y: tabsY, w, h: 32 };
    tabX += w + 14;
    return rect;
  });
  const cardsY = tabsY + 32 + (v === 2 ? 16 : 12);
  const cardW = (contentW - gap * 3) / 4;
  const cards = CARDS.map((_, i) => {
    const rect = {
      x: contentX + i * (cardW + gap),
      y: cardsY,
      w: cardW,
      h: 92
    };
    return {
      rect,
      title: { x: rect.x + cardPad, y: rect.y + cardPad, w: 150, h: 18 },
      time: { x: rect.x + cardPad, y: rect.y + cardPad + 21, w: 110, h: 15 },
      status: {
        x: rect.x + cardPad - 4,
        y: rect.y + rect.h - cardPad - 24,
        w: rect.w - cardPad * 2 + 8,
        h: 26
      },
      chevron: {
        x: rect.x + rect.w - cardPad - 20,
        y: rect.y + cardPad - 2,
        w: 20,
        h: 20
      }
    };
  });
  const calY = cardsY + 92 + 22;
  const calendar = {
    x: contentX,
    y: calY,
    w: contentW,
    h: WIN.y + WIN.h - calY - 16
  };
  const gutter = 56;
  const colW = (contentW - gutter) / DAYS.length;
  const dayHeaderH = 30;
  const hourH = (calendar.h - dayHeaderH) / 4;
  const columns = DAYS.map(
    (_, i) => ({
      x: contentX + gutter + i * colW,
      y: calY,
      w: colW,
      h: calendar.h
    })
  );
  const events = EVENTS.map((event) => ({
    ...event,
    rect: {
      x: columns[event.day].x + 4,
      y: calY + dayHeaderH + event.from * hourH + 3,
      w: colW - 8,
      h: (event.to - event.from) * hourH - 6
    }
  }));
  return {
    v,
    pad,
    gap,
    cardPad,
    radius,
    contentX,
    header,
    button,
    tabs,
    cards,
    calendar,
    columns,
    gutter,
    dayHeaderH,
    hourH,
    events,
    sidebar: { x: WIN.x, y: WIN.y, w: SIDE_W, h: WIN.h },
    sideActive: { x: WIN.x + 10, y: WIN.y + 158, w: SIDE_W - 20, h: 30 }
  };
}
var abs = (r) => ({
  position: "absolute",
  left: r.x,
  top: r.y,
  width: r.w,
  height: r.h
});
function Glyph({
  size = 14,
  color = C.soft
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        width: size,
        height: size,
        borderRadius: 4,
        border: `1.5px solid ${color}`,
        flexShrink: 0
      }
    }
  );
}
var SIDE_ITEMS = [
  "Inbox",
  "Dashboard",
  { section: "Workspace" },
  "Calendar",
  "Time off",
  "People",
  "Payroll",
  "Projects",
  "Documents",
  { section: "Favorites" },
  "Loom Mobile App",
  "Monday Re-design",
  "Udemy Courses"
];
function Sidebar({ l }) {
  let y = WIN.y + 68;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...abs({ x: WIN.x, y: WIN.y, w: SIDE_W, h: WIN.h }),
          borderRight: `1px solid ${C.stroke}`
        }
      }
    ),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: WIN.x + 18,
          top: WIN.y + 18,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 14,
          fontWeight: 600,
          color: C.ink
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 22,
                height: 22,
                borderRadius: 11,
                background: C.primary
              }
            }
          ),
          "Synergy"
        ]
      }
    ),
    SIDE_ITEMS.map((item) => {
      const top = y;
      if (typeof item !== "string") {
        y += 30;
        return /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: WIN.x + 20,
              top: top + 10,
              fontSize: 11,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: C.soft
            },
            children: item.section
          },
          item.section
        );
      }
      y += 30;
      const active = item === "Calendar";
      return /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            ...abs(
              active ? l.sideActive : { x: WIN.x + 10, y: top, w: SIDE_W - 20, h: 30 }
            ),
            display: "flex",
            alignItems: "center",
            gap: 10,
            paddingLeft: 10,
            borderRadius: l.v === 2 ? 8 : 5,
            background: active ? C.weak : void 0,
            fontSize: 13,
            fontWeight: active ? 500 : 400,
            color: active ? C.ink : C.sub
          },
          children: [
            /* @__PURE__ */ jsx(Glyph, { color: active ? C.primary : C.soft }),
            item
          ]
        },
        item
      );
    }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          position: "absolute",
          left: WIN.x + 18,
          top: WIN.y + WIN.h - 44,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 13,
          color: C.ink
        },
        children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 26,
                height: 26,
                borderRadius: 13,
                background: "linear-gradient(135deg,#FBC5A6,#F17B6A)"
              }
            }
          ),
          "Olivia Hart"
        ]
      }
    )
  ] });
}
function Header({ l }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          ...abs(l.header),
          borderBottom: `1px solid ${C.stroke}`,
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingLeft: l.pad,
          fontSize: 14
        },
        children: [
          /* @__PURE__ */ jsx(Glyph, { size: 16, color: C.sub }),
          /* @__PURE__ */ jsx("span", { style: { fontWeight: 600, color: C.ink }, children: "Monday, November 2" }),
          /* @__PURE__ */ jsx("span", { style: { color: C.soft }, children: "You have 3 meetings and 1 event today." })
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...abs({ x: l.button.x - 104, y: l.button.y, w: 92, h: l.button.h }),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          borderRadius: l.v === 2 ? 8 : 6,
          border: `1px solid ${C.stroke}`,
          fontSize: 13,
          color: C.sub
        },
        children: "Schedule"
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...abs(l.button),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: l.v === 2 ? 8 : 6,
          background: l.v === 2 ? C.primary : "#8B5CF6",
          color: "#fff",
          fontSize: 13,
          fontWeight: 500
        },
        children: "+ Create event"
      }
    )
  ] });
}
function Tabs({ l }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    TABS.map((tab, i) => /* @__PURE__ */ jsxs(
      "div",
      {
        style: {
          ...abs(l.tabs[i]),
          display: "flex",
          alignItems: "center",
          gap: 7,
          fontSize: 13,
          fontWeight: i === 0 ? 500 : 400,
          color: i === 0 ? C.ink : C.sub,
          borderBottom: i === 0 ? `2px solid ${C.primary}` : void 0
        },
        children: [
          /* @__PURE__ */ jsx(Glyph, { color: i === 0 ? C.primary : C.soft }),
          tab.label,
          /* @__PURE__ */ jsx(
            "span",
            {
              style: {
                fontSize: 11,
                fontWeight: 500,
                color: i === 0 ? "#fff" : C.soft,
                background: i === 0 ? l.v === 2 ? C.primary : "#8B5CF6" : void 0,
                borderRadius: 8,
                padding: i === 0 ? "1px 6px" : 0
              },
              children: tab.count
            }
          )
        ]
      },
      tab.label
    )),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: l.contentX,
          top: l.tabs[0].y + 32,
          width: WIN.x + WIN.w - l.pad - l.contentX,
          height: 1,
          background: C.stroke
        }
      }
    )
  ] });
}
function Cards({ l }) {
  return /* @__PURE__ */ jsx(Fragment, { children: CARDS.map((card, i) => {
    const r = l.cards[i];
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            ...abs(r.rect),
            borderRadius: l.radius,
            border: `1px solid ${C.stroke}`,
            background: "#fff",
            boxShadow: "0 1px 2px rgba(10,13,20,0.04)"
          }
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            ...abs(r.title),
            width: r.rect.w - l.cardPad * 2 - 24,
            fontSize: l.v === 2 ? 14 : 13.5,
            fontWeight: 600,
            color: C.ink,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis"
          },
          children: card.title
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: { ...abs(r.time), width: 160, fontSize: 12, color: C.sub },
          children: card.time
        }
      ),
      /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            ...abs(r.chevron),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: C.soft,
            fontSize: 11
          },
          children: "⌄"
        }
      ),
      /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            ...abs(r.status),
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 8px",
            borderRadius: l.v === 2 ? 6 : 4,
            background: card.bg,
            fontSize: 12
          },
          children: [
            /* @__PURE__ */ jsxs(
              "span",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: C.ink
                },
                children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      style: {
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        background: card.dot
                      }
                    }
                  ),
                  card.status
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "span",
              {
                style: {
                  color: C.sub,
                  textDecoration: i === 0 ? "underline" : void 0
                },
                children: card.action
              }
            )
          ]
        }
      )
    ] }, card.title);
  }) });
}
function Calendar({ l }) {
  const { calendar: cal, columns, dayHeaderH, hourH } = l;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    DAYS.map((day, i) => /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...abs({
            x: columns[i].x,
            y: cal.y,
            w: columns[i].w,
            h: dayHeaderH
          }),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 12,
          fontWeight: i === 0 ? 600 : 400,
          color: i === 0 ? C.ink : C.soft,
          borderLeft: `1px solid ${C.stroke}`,
          borderBottom: `1px solid ${C.stroke}`
        },
        children: day
      },
      day
    )),
    HOURS.slice(0, 4).map((hour, i) => /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: cal.x,
          top: cal.y + dayHeaderH + i * hourH - 2,
          width: l.gutter - 10,
          textAlign: "right",
          fontSize: 11,
          color: C.soft
        },
        children: hour
      },
      hour
    )),
    columns.map((col) => /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          left: col.x,
          top: cal.y + dayHeaderH,
          width: 1,
          height: cal.h - dayHeaderH,
          background: C.stroke
        }
      },
      col.x
    )),
    l.events.map((event) => {
      const tone = TONES[event.tone];
      return /* @__PURE__ */ jsx(
        "div",
        {
          style: {
            ...abs(event.rect),
            borderRadius: l.v === 2 ? 8 : 4,
            background: tone.bg,
            padding: "6px 8px",
            fontSize: 11.5,
            fontWeight: 500,
            color: tone.ink,
            overflow: "hidden",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis"
          },
          children: event.title
        },
        `${event.day}-${event.from}`
      );
    })
  ] });
}
function DemoDashboard({ v }) {
  const l = demoLayout(v);
  return /* @__PURE__ */ jsxs("div", { style: { position: "absolute", inset: 0, fontFamily: FONT }, children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...abs(WIN),
          background: C.window,
          borderRadius: 16,
          boxShadow: "0 0 0 1px rgba(10,13,20,0.04), 0 16px 40px -12px rgba(10,13,20,0.12)"
        }
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          ...abs(WIN),
          borderRadius: 16,
          overflow: "hidden"
        },
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            style: {
              position: "absolute",
              left: -WIN.x,
              top: -WIN.y,
              width: 1280,
              height: 720
            },
            children: [
              /* @__PURE__ */ jsx(Sidebar, { l }),
              /* @__PURE__ */ jsx(Header, { l }),
              /* @__PURE__ */ jsx(Tabs, { l }),
              /* @__PURE__ */ jsx(Cards, { l }),
              /* @__PURE__ */ jsx(Calendar, { l })
            ]
          }
        )
      }
    )
  ] });
}
var clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
function progress(frame, start, duration) {
  return interpolate(frame, [start, start + duration], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic)
  });
}
function usePop(delay) {
  return progress(useAuditFrame(), delay, 12);
}
function Layer({ children }) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      width: 1280,
      height: 720,
      viewBox: "0 0 1280 720",
      style: { position: "absolute", inset: 0, overflow: "visible" },
      children
    }
  );
}
function Pill({
  x,
  y,
  text,
  color,
  delay = 0,
  anchor = "center",
  ink = "#fff"
}) {
  const pop = usePop(delay);
  const shift = {
    center: "translate(-50%, -50%)",
    above: "translate(-50%, calc(-100% - 5px))",
    below: "translate(-50%, 5px)",
    left: "translate(calc(-100% - 6px), -50%)",
    right: "translate(6px, -50%)",
    aboveStart: "translate(0, calc(-100% - 5px))",
    aboveEnd: "translate(-100%, calc(-100% - 5px))",
    belowStart: "translate(0, 5px)"
  }[anchor];
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        position: "absolute",
        left: x,
        top: y,
        transform: `${shift} scale(${0.7 + 0.3 * pop})`,
        opacity: Math.min(1, pop * 1.4),
        background: color,
        color: ink,
        fontFamily: MONO,
        fontSize: 10.5,
        fontWeight: 600,
        lineHeight: "15px",
        padding: "0 5px",
        borderRadius: 3,
        whiteSpace: "nowrap"
      },
      children: text
    }
  );
}
function Ruler({
  from,
  to,
  label,
  color,
  delay = 0,
  labelSide
}) {
  const frame = useAuditFrame();
  const grow = progress(frame, delay, 12);
  const ticks = progress(frame, delay - 2, 6);
  const horizontal = Math.abs(to[0] - from[0]) >= Math.abs(to[1] - from[1]);
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const x1 = mx + (from[0] - mx) * grow;
  const y1 = my + (from[1] - my) * grow;
  const x2 = mx + (to[0] - mx) * grow;
  const y2 = my + (to[1] - my) * grow;
  const t = 4 * ticks;
  const tick = (x, y) => horizontal ? `M${x} ${y - t}V${y + t}` : `M${x - t} ${y}H${x + t}`;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(Layer, { children: [
      /* @__PURE__ */ jsx(
        "path",
        {
          d: `${tick(...from)}${tick(...to)}`,
          stroke: color,
          strokeWidth: 1.25,
          fill: "none"
        }
      ),
      /* @__PURE__ */ jsx(
        "line",
        {
          x1,
          y1,
          x2,
          y2,
          stroke: color,
          strokeWidth: 1.25
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      Pill,
      {
        x: mx,
        y: my,
        text: label,
        color,
        delay: delay + 7,
        anchor: labelSide ?? (horizontal ? "above" : "left")
      }
    )
  ] });
}
function OutlineBox({
  rect,
  color,
  delay = 0,
  radius = 3,
  inset = -3,
  dashed,
  fill
}) {
  const frame = useAuditFrame();
  const draw = progress(frame, delay, 14);
  const x = rect.x + inset;
  const y = rect.y + inset;
  const w = rect.w - inset * 2;
  const h = rect.h - inset * 2;
  return /* @__PURE__ */ jsx(Layer, { children: /* @__PURE__ */ jsx(
    "rect",
    {
      x,
      y,
      width: w,
      height: h,
      rx: radius,
      fill: fill ?? "none",
      fillOpacity: draw,
      stroke: color,
      strokeWidth: 1.25,
      pathLength: 1,
      strokeDasharray: dashed ? void 0 : `${draw} 1`,
      strokeOpacity: dashed ? draw : 1,
      style: dashed ? { strokeDasharray: "3 3" } : void 0
    }
  ) });
}
function CornerArc({
  x,
  y,
  r,
  color,
  label,
  delay = 0
}) {
  const frame = useAuditFrame();
  const draw = progress(frame, delay, 12);
  const size = Math.max(r, 10) + 4;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Layer, { children: /* @__PURE__ */ jsx(
      "path",
      {
        d: `M${x} ${y + size}A${size} ${size} 0 0 1 ${x + size} ${y}`,
        stroke: color,
        strokeWidth: 1.5,
        fill: "none",
        pathLength: 1,
        strokeDasharray: `${draw} 1`,
        strokeLinecap: "round"
      }
    ) }),
    /* @__PURE__ */ jsx(
      Pill,
      {
        x: x - 2,
        y: y - 2,
        text: label,
        color,
        delay: delay + 8,
        anchor: "aboveStart"
      }
    )
  ] });
}
function ScanBand({
  y,
  color,
  x = 0,
  w = 1280,
  trail = 90,
  opacity = 1
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: { position: "absolute", inset: 0, opacity, pointerEvents: "none" },
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: x,
              width: w,
              top: y - trail,
              height: trail,
              background: `linear-gradient(to bottom, transparent, ${color}2E)`
            }
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            style: {
              position: "absolute",
              left: x,
              width: w,
              top: y - 1,
              height: 2,
              background: color,
              boxShadow: `0 0 12px 1px ${color}`
            }
          }
        )
      ]
    }
  );
}
function SplitAt({
  y,
  top,
  bottom
}) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          clipPath: `inset(${Math.max(0, y)}px 0 0 0)`
        },
        children: bottom
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        style: {
          position: "absolute",
          inset: 0,
          clipPath: `inset(0 0 ${Math.max(0, 720 - y)}px 0)`
        },
        children: top
      }
    )
  ] });
}
function easeInOut(frame, input, output) {
  return interpolate(frame, input, output, {
    ...clamp,
    easing: Easing.inOut(Easing.cubic)
  });
}
var AUDIT_COLORS = {
  audit: C.error,
  fix: C.blue,
  scan: C.primary,
  ink: C.ink,
  stage: C.stage
};
function demoMeasures(l) {
  const card = l.cards[0];
  const next = l.cards[1];
  const tabsBottom = l.tabs[0].y + 32;
  const headerBottom = l.header.y + l.header.h;
  const tabGapX = l.tabs[1].x + l.tabs[1].w + 7;
  const right = l.button.x + l.button.w + 8;
  return [
    {
      from: [l.header.x, l.tabs[0].y + 16],
      to: [l.contentX, l.tabs[0].y + 16],
      label: `pad ${l.pad}`,
      side: "below"
    },
    {
      from: [tabGapX, headerBottom],
      to: [tabGapX, l.tabs[0].y],
      label: `${l.tabs[0].y - headerBottom}`,
      side: "right"
    },
    {
      from: [next.rect.x + 150, tabsBottom],
      to: [next.rect.x + 150, next.rect.y],
      label: `${next.rect.y - tabsBottom}`,
      side: "right"
    },
    {
      from: [card.rect.x + card.rect.w, card.rect.y + 46],
      to: [next.rect.x, card.rect.y + 46],
      label: `gap ${l.gap}`
    },
    {
      from: [card.rect.x, card.title.y + 9],
      to: [card.title.x, card.title.y + 9],
      label: `${l.cardPad}`,
      side: "left"
    },
    {
      from: [card.title.x + 96, card.rect.y],
      to: [card.title.x + 96, card.title.y],
      label: `${l.cardPad}`,
      side: "right"
    },
    {
      from: [right, l.button.y],
      to: [right, l.button.y + l.button.h],
      label: `h ${l.button.h}`,
      side: "below"
    }
  ];
}
function demoRadii(l) {
  const next = l.cards[1].rect;
  return [{ x: next.x, y: next.y, r: l.radius, label: `radius ${l.radius}` }];
}
function demoIssues(l) {
  return [
    { rect: l.cards[0].title, note: "13.5 → 14", side: "start" },
    { rect: l.cards[0].status, note: "radius 4 → 6", side: "below" },
    { rect: l.cards[0].chevron, note: "hit 20 → 24", side: "end" },
    { rect: l.button, note: "#8B5CF6 ≠ primary", side: "end" },
    { rect: l.sideActive, note: "radius 5 → 8", side: "start" },
    { rect: l.events[2].rect, note: "radius 4 → 8", side: "start" },
    { rect: l.events[6].rect, note: "pad 6 → 8", side: "start" }
  ];
}
function demoTokens(l) {
  const [c0, c1, c2, c3] = l.cards;
  const chipY = l.calendar.y + 70;
  return [
    {
      anchor: [c0.status.x + 12, c0.status.y + 13],
      at: [c0.rect.x + 50, chipY + 50],
      label: "state/success/lighter",
      swatch: C.successBg
    },
    {
      anchor: [c0.title.x + 40, c0.title.y + 9],
      at: [c0.rect.x + 170, chipY],
      label: "text/strong-950",
      swatch: C.ink
    },
    {
      anchor: [c1.status.x + 12, c1.status.y + 13],
      at: [c1.rect.x + 110, chipY + 92],
      label: "state/warning/base",
      swatch: C.warning
    },
    {
      anchor: [c2.status.x + 12, c2.status.y + 13],
      at: [c2.rect.x + 90, chipY + 20],
      label: "state/error/base",
      swatch: C.error
    },
    {
      anchor: [c3.rect.x + c3.rect.w, c3.rect.y + 40],
      at: [c3.rect.x + 90, chipY + 70],
      label: "stroke/soft-200",
      swatch: C.stroke
    }
  ];
}
function demoGuides(l) {
  const cal = l.calendar;
  const today = l.columns[0];
  return {
    columns: [...l.columns.map((col) => col.x), cal.x + cal.w],
    top: cal.y,
    bottom: cal.y + cal.h,
    highlight: { rect: today, label: "Mon 2 · today" },
    ruler: {
      from: [cal.x, cal.y + l.dayHeaderH + 14],
      to: [cal.x + l.gutter, cal.y + l.dayHeaderH + 14],
      label: `w ${l.gutter}`,
      side: "below"
    },
    now: {
      y: cal.y + l.dayHeaderH + 1.25 * l.hourH,
      from: cal.x + l.gutter,
      to: cal.x + cal.w,
      label: "10:15 AM"
    }
  };
}
function demoFocus(l) {
  const card = l.cards[0];
  const r = card.rect;
  const below = r.y + r.h + 34;
  return {
    rect: r,
    measures: [
      {
        from: [r.x, card.title.y + 9],
        to: [card.title.x, card.title.y + 9],
        label: `${l.cardPad}`,
        side: "below"
      },
      {
        from: [card.title.x + 110, r.y],
        to: [card.title.x + 110, card.title.y],
        label: `${l.cardPad}`,
        side: "right"
      },
      {
        from: [r.x + r.w + 8, card.status.y],
        to: [r.x + r.w + 8, card.status.y + card.status.h],
        label: `h ${card.status.h}`,
        side: "right"
      },
      {
        from: [card.chevron.x - 2, card.chevron.y - 6],
        to: [card.chevron.x + card.chevron.w + 2, card.chevron.y - 6],
        label: "24"
      }
    ],
    radii: [{ x: r.x, y: r.y, r: l.radius, label: `radius ${l.radius}` }],
    tokens: [
      {
        anchor: [card.status.x + 12, card.status.y + 13],
        at: [r.x + 40, below],
        label: "state/success/base",
        swatch: C.success
      },
      {
        anchor: [card.title.x + 60, card.title.y + 9],
        at: [r.x + 205, below - 4],
        label: "text/strong-950",
        swatch: C.ink
      },
      {
        anchor: [card.time.x + 40, card.time.y + 8],
        at: [r.x + 70, below + 30],
        label: "text/sub-600",
        swatch: C.sub
      },
      {
        anchor: [r.x + r.w, r.y + 30],
        at: [r.x + 230, below + 30],
        label: "stroke/soft-200",
        swatch: C.stroke
      }
    ]
  };
}
function demoSet(v) {
  const l = demoLayout(v);
  return {
    layout: l,
    measures: demoMeasures(l),
    radii: demoRadii(l),
    issues: demoIssues(l),
    tokens: demoTokens(l),
    guides: demoGuides(l),
    focus: demoFocus(l),
    /** Rect around the tabs and the card row. */
    cardRow: {
      x: l.contentX,
      y: l.tabs[0].y,
      w: l.calendar.w,
      h: l.cards[0].rect.y + 92 - l.tabs[0].y
    }
  };
}
var DEMO = { before: demoSet(1), after: demoSet(2) };
function MeasureMarks({
  measures,
  radii = [],
  color,
  start = 0,
  stagger = 5
}) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    measures.map((m, i) => /* @__PURE__ */ jsx(
      Ruler,
      {
        from: m.from,
        to: m.to,
        label: m.label,
        color,
        delay: start + i * stagger,
        labelSide: m.side
      },
      `${m.from.join()}-${m.to.join()}`
    )),
    radii.map((r, i) => /* @__PURE__ */ jsx(
      CornerArc,
      {
        x: r.x,
        y: r.y,
        r: r.r,
        label: r.label,
        color,
        delay: start + (measures.length + i) * stagger
      },
      `${r.x}-${r.y}`
    ))
  ] });
}
var NOTE_SPOT = {
  start: (r) => ({
    x: r.x - 3,
    y: r.y - 3,
    anchor: "aboveStart"
  }),
  end: (r) => ({
    x: r.x + r.w + 3,
    y: r.y - 3,
    anchor: "aboveEnd"
  }),
  below: (r) => ({
    x: r.x - 3,
    y: r.y + r.h + 3,
    anchor: "belowStart"
  })
};
function IssueMarks({
  issues,
  color,
  start = 0,
  stagger = 4
}) {
  return /* @__PURE__ */ jsx(Fragment, { children: issues.map((issue, i) => /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx(
      OutlineBox,
      {
        rect: issue.rect,
        color,
        delay: start + i * stagger
      }
    ),
    /* @__PURE__ */ jsx(
      Pill,
      {
        ...NOTE_SPOT[issue.side ?? "start"](issue.rect),
        text: issue.note,
        color,
        delay: start + i * stagger + 10
      }
    )
  ] }, `${issue.rect.x}-${issue.rect.y}-${issue.note}`)) });
}
function VersionChip({
  brand,
  versions,
  fixed,
  colors
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        position: "absolute",
        left: WIN.x,
        top: 26,
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 15,
        fontWeight: 600,
        color: C.ink
      },
      children: [
        brand,
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              fontFamily: MONO,
              fontSize: 11,
              color: "#fff",
              background: fixed ? colors[1] : colors[0],
              borderRadius: 999,
              padding: "1px 8px"
            },
            children: fixed ? versions[1] : versions[0]
          }
        )
      ]
    }
  );
}

// ../references/remocn/registry/remocn/scan-fix/index.tsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var scanFixDefaults = {
  brand: "Synergy",
  versions: ["v1.0", "v2.0"],
  scanColor: AUDIT_COLORS.scan,
  beforeColor: AUDIT_COLORS.audit,
  afterColor: AUDIT_COLORS.fix,
  background: AUDIT_COLORS.stage,
  speed: 1
};
var scanFixLength = 100;
var SCAN_START = 18;
var SCAN_LENGTH = 80;
function ScanFix(props) {
  const { speed = 1 } = props;
  return /* @__PURE__ */ jsx2(AuditClock, { speed, children: /* @__PURE__ */ jsx2(Scene, { ...props }) });
}
function DemoBefore({ color }) {
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx2(DemoDashboard, { v: 1 }),
    /* @__PURE__ */ jsx2(
      MeasureMarks,
      {
        measures: DEMO.before.measures,
        radii: DEMO.before.radii,
        color,
        start: -200
      }
    ),
    /* @__PURE__ */ jsx2(IssueMarks, { issues: DEMO.before.issues, color, start: -200 })
  ] });
}
function DemoAfter({ color }) {
  return /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx2(DemoDashboard, { v: 2 }),
    /* @__PURE__ */ jsx2(
      MeasureMarks,
      {
        measures: DEMO.after.measures,
        radii: DEMO.after.radii,
        color,
        start: -200
      }
    )
  ] });
}
function Scene({
  before,
  after,
  brand = scanFixDefaults.brand,
  versions = scanFixDefaults.versions,
  scanColor = scanFixDefaults.scanColor,
  beforeColor = scanFixDefaults.beforeColor,
  afterColor = scanFixDefaults.afterColor,
  background = scanFixDefaults.background
}) {
  const frame = useAuditFrame();
  const y = easeInOut(
    frame,
    [SCAN_START, SCAN_START + SCAN_LENGTH],
    [-20, 760]
  );
  const band = easeInOut(
    frame,
    [
      SCAN_START - 4,
      SCAN_START + 2,
      SCAN_START + SCAN_LENGTH - 6,
      SCAN_START + SCAN_LENGTH + 2
    ],
    [0, 1, 1, 0]
  );
  return /* @__PURE__ */ jsxs2(AbsoluteFill, { style: { background, fontFamily: FONT }, children: [
    /* @__PURE__ */ jsx2(
      SplitAt,
      {
        y,
        bottom: before ?? /* @__PURE__ */ jsx2(DemoBefore, { color: beforeColor }),
        top: after ?? /* @__PURE__ */ jsx2(DemoAfter, { color: afterColor })
      }
    ),
    brand && /* @__PURE__ */ jsx2(
      VersionChip,
      {
        brand,
        versions,
        fixed: y > 36,
        colors: [beforeColor, afterColor]
      }
    ),
    /* @__PURE__ */ jsx2(ScanBand, { y, color: scanColor, opacity: band })
  ] });
}
export {
  ScanFix,
  scanFixDefaults,
  scanFixLength
};
