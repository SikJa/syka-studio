/*
 * AI Prompt Flow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn-ui/ai-prompt-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn-ui/spinner/index.tsx
import { useCurrentFrame } from "./isla/cuadros";
import { jsx } from "react/jsx-runtime";
function Spinner({
  size = 20,
  color = "currentColor",
  speed = 1,
  strokeWidth = 2.5,
  className
}) {
  const rotation = useCurrentFrame() * speed * 6;
  return /* @__PURE__ */ jsx(
    "svg",
    {
      className,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      style: { transform: `rotate(${rotation}deg)` },
      children: /* @__PURE__ */ jsx(
        "circle",
        {
          cx: "12",
          cy: "12",
          r: "9",
          stroke: color,
          strokeWidth,
          strokeLinecap: "round",
          strokeDasharray: "44",
          strokeDashoffset: "33"
        }
      )
    }
  );
}

// ../references/remocn/registry/remocn-ui/core/color.ts
import {
  clampChroma,
  converter,
  formatRgb,
  interpolate,
  parse
} from "culori";
var toRgb = converter("rgb");
var toOklch = converter("oklch");
function resolveColorString(s) {
  const trimmed = s.trim();
  if (trimmed.startsWith("var(")) {
    if (false) {
      console.warn(
        `[remocn-ui] mixOklch cannot resolve CSS variable "${trimmed}" under Remotion's per-frame render. Animated colors must be concrete oklch/hex/rgb values supplied via the theme. Falling back to the JS default.`
      );
    }
    return "#000";
  }
  if (!parse(trimmed)) {
    if (false) {
      console.warn(
        `[remocn-ui] mixOklch could not parse "${trimmed}"; using black.`
      );
    }
    return "#000";
  }
  return trimmed;
}
function mixOklch(a, b, t) {
  const mixed = clampChroma(
    interpolate([resolveColorString(a), resolveColorString(b)], "oklch")(t),
    "oklch",
    "rgb"
  );
  return toCss(toRgb(mixed));
}
function toCss(color) {
  return formatRgb(color);
}

// ../references/remocn/registry/remocn-ui/core/motion.ts
var easings = {
  linear: (t) => t,
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t * t * t,
  inOut: (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
};

// ../references/remocn/registry/remocn-ui/core/theme.ts
import { createContext, createElement, useContext } from "react";
var defaultLightTheme = {
  background: "oklch(1 0 0)",
  foreground: "oklch(0.145 0 0)",
  card: "oklch(1 0 0)",
  cardForeground: "oklch(0.145 0 0)",
  popover: "oklch(1 0 0)",
  popoverForeground: "oklch(0.145 0 0)",
  primary: "oklch(0.205 0 0)",
  primaryForeground: "oklch(0.985 0 0)",
  secondary: "oklch(0.97 0 0)",
  secondaryForeground: "oklch(0.205 0 0)",
  muted: "oklch(0.97 0 0)",
  mutedForeground: "oklch(0.556 0 0)",
  accent: "oklch(0.97 0 0)",
  accentForeground: "oklch(0.205 0 0)",
  destructive: "oklch(0.577 0.245 27.325)",
  destructiveForeground: "oklch(0.985 0 0)",
  border: "oklch(0.922 0 0)",
  input: "oklch(0.922 0 0)",
  ring: "oklch(0.708 0 0)",
  radius: 10
};
var defaultDarkTheme = {
  background: "oklch(0.145 0 0)",
  foreground: "oklch(0.985 0 0)",
  card: "oklch(0.205 0 0)",
  cardForeground: "oklch(0.985 0 0)",
  popover: "oklch(0.205 0 0)",
  popoverForeground: "oklch(0.985 0 0)",
  primary: "oklch(0.922 0 0)",
  primaryForeground: "oklch(0.205 0 0)",
  secondary: "oklch(0.269 0 0)",
  secondaryForeground: "oklch(0.985 0 0)",
  muted: "oklch(0.269 0 0)",
  mutedForeground: "oklch(0.708 0 0)",
  accent: "oklch(0.269 0 0)",
  accentForeground: "oklch(0.985 0 0)",
  destructive: "oklch(0.704 0.191 22.216)",
  destructiveForeground: "oklch(0.985 0 0)",
  border: "oklch(1 0 0 / 10%)",
  input: "oklch(1 0 0 / 15%)",
  ring: "oklch(0.556 0 0)",
  radius: 10
};
var RemocnThemeContext = createContext({});
function useRemocnTheme(override, modeOverride) {
  const ctx = useContext(RemocnThemeContext);
  const mode = modeOverride ?? ctx.mode ?? "light";
  const base = mode === "dark" ? defaultDarkTheme : defaultLightTheme;
  return { ...base, ...ctx.theme, ...override };
}

// ../references/remocn/registry/remocn-ui/core/timeline.ts
import { useCurrentFrame as useCurrentFrame2, useVideoConfig } from "./isla/cuadros";
function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}
function revealedText(full, count) {
  const c = Math.max(0, Math.min(full.length, Math.floor(count)));
  return full.slice(0, c);
}
function useStateTransition(steps, defaultState, speed = 1, defaultDuration = 8) {
  const effectiveFrame = useCurrentFrame2() * speed;
  const started = steps.map((step, index) => ({ step, index })).sort((a, b) => a.step.at - b.step.at || a.index - b.index).filter((e) => e.step.at <= effectiveFrame);
  if (started.length === 0)
    return { from: defaultState, to: defaultState, progress: 1 };
  const to = started[started.length - 1].step;
  const from = started.length >= 2 ? started[started.length - 2].step : null;
  const dur = to.duration ?? defaultDuration;
  const progress = dur > 0 ? clamp01((effectiveFrame - to.at) / dur) : 1;
  return { from: from ? from.state : defaultState, to: to.state, progress };
}

// ../references/remocn/registry/remocn-ui/button/index.tsx
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
function justify(align) {
  return align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center";
}
var CHECK_PATH_LENGTH = 14;
var SIZE_STYLES = {
  sm: { height: 32, padding: "0 12px", fontSize: 13, gap: 6 },
  default: { height: 40, padding: "0 20px", fontSize: 15, gap: 8 },
  lg: { height: 48, padding: "0 28px", fontSize: 17, gap: 10 }
};
function variantTokens(variant, theme) {
  const variants = {
    secondary: {
      bg: theme.secondary,
      fg: theme.secondaryForeground,
      hoverBg: mixOklch(theme.secondary, theme.muted, 1),
      border: "transparent"
    },
    destructive: {
      bg: theme.destructive,
      fg: theme.destructiveForeground,
      hoverBg: mixOklch(theme.destructive, theme.foreground, 0.12),
      border: "transparent"
    },
    outline: {
      bg: "transparent",
      fg: theme.foreground,
      hoverBg: theme.accent,
      border: theme.border
    },
    ghost: {
      bg: "transparent",
      fg: theme.foreground,
      hoverBg: theme.accent,
      border: "transparent"
    },
    default: {
      bg: theme.primary,
      fg: theme.primaryForeground,
      hoverBg: mixOklch(theme.primary, theme.foreground, 0.1),
      border: "transparent"
    }
  };
  return variants[variant] ?? variants.default;
}
function buttonStyleContext(variant, theme) {
  const tokens = variantTokens(variant, theme);
  const restBg = tokens.bg === "transparent" ? theme.background : tokens.bg;
  return {
    restBg,
    hoverBg: tokens.hoverBg,
    pressBg: tokens.bg === "transparent" ? tokens.hoverBg : mixOklch(tokens.hoverBg, theme.foreground, 0.08),
    primary: theme.primary
  };
}
function buttonStyle(state, ctx) {
  switch (state) {
    case "hover":
      return {
        translateY: -1,
        scale: 1,
        background: ctx.hoverBg,
        labelOpacity: 1,
        spinnerOpacity: 0,
        checkOpacity: 0
      };
    case "press":
      return {
        translateY: -1,
        scale: 0.97,
        background: ctx.pressBg,
        labelOpacity: 1,
        spinnerOpacity: 0,
        checkOpacity: 0
      };
    case "loading":
      return {
        translateY: -1,
        scale: 1,
        background: ctx.hoverBg,
        labelOpacity: 0,
        spinnerOpacity: 1,
        checkOpacity: 0
      };
    case "success":
      return {
        translateY: -1,
        scale: 1,
        background: ctx.primary,
        labelOpacity: 0,
        spinnerOpacity: 0,
        checkOpacity: 1
      };
    default:
      return {
        translateY: 0,
        scale: 1,
        background: ctx.restBg,
        labelOpacity: 1,
        spinnerOpacity: 0,
        checkOpacity: 0
      };
  }
}
function Button({
  state = "idle",
  style,
  label = "Continue",
  variant = "default",
  size = "default",
  theme: themeOverride,
  primary,
  speed = 1,
  align = "center",
  className
}) {
  const theme = useRemocnTheme(
    { ...themeOverride, ...primary ? { primary } : {} },
    "light"
  );
  const sizeStyle = SIZE_STYLES[size];
  const tokens = variantTokens(variant, theme);
  const ctx = buttonStyleContext(variant, theme);
  const v = style ?? buttonStyle(state, ctx);
  const iconSize = Math.round(sizeStyle.fontSize * 1.1);
  return /* @__PURE__ */ jsx2(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: justify(align),
        background: "transparent",
        fontFamily: "Geist, -apple-system, BlinkMacSystemFont, sans-serif"
      },
      children: /* @__PURE__ */ jsx2(
        "button",
        {
          type: "button",
          className,
          style: {
            position: "relative",
            transform: `translateY(${v.translateY}px) scale(${v.scale})`,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: sizeStyle.gap,
            height: sizeStyle.height,
            padding: sizeStyle.padding,
            fontSize: sizeStyle.fontSize,
            fontWeight: 500,
            letterSpacing: "-0.01em",
            color: tokens.fg,
            background: v.background,
            border: variant === "outline" ? `1px solid ${tokens.border}` : "1px solid transparent",
            borderRadius: theme.radius,
            cursor: "pointer"
          },
          children: /* @__PURE__ */ jsxs("span", { style: { position: "relative", display: "inline-flex" }, children: [
            /* @__PURE__ */ jsx2("span", { style: { opacity: v.labelOpacity }, children: label }),
            /* @__PURE__ */ jsx2(
              "span",
              {
                style: {
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: v.spinnerOpacity
                },
                children: /* @__PURE__ */ jsx2(Spinner, { color: tokens.fg, speed, size: iconSize })
              }
            ),
            /* @__PURE__ */ jsx2(
              "span",
              {
                style: {
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: v.checkOpacity
                },
                children: /* @__PURE__ */ jsx2(
                  "svg",
                  {
                    width: iconSize,
                    height: iconSize,
                    viewBox: "0 0 24 24",
                    fill: "none",
                    children: /* @__PURE__ */ jsx2(
                      "path",
                      {
                        d: "M5 12.5l4.5 4.5L19 7",
                        stroke: tokens.fg,
                        strokeWidth: "2.6",
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        strokeDasharray: CHECK_PATH_LENGTH,
                        strokeDashoffset: 0,
                        pathLength: CHECK_PATH_LENGTH
                      }
                    )
                  }
                )
              }
            )
          ] })
        }
      )
    }
  );
}

// ../references/remocn/registry/remocn-ui/caret/index.tsx
import { useCurrentFrame as useCurrentFrame3, useVideoConfig as useVideoConfig2 } from "./isla/cuadros";
import { jsx as jsx3 } from "react/jsx-runtime";
function caretBlinkOpacity(frame, opts) {
  const cycles = opts.blinkPerSecond <= 0 ? 1 : opts.blinkPerSecond;
  const halfPeriod = opts.fps / cycles / 2;
  if (halfPeriod <= 0) return 1;
  return Math.floor(frame * opts.speed / halfPeriod) % 2 === 0 ? 1 : 0;
}
function Caret({
  color = "currentColor",
  width = 2,
  height = 18,
  radius = 1,
  opacity,
  blink = false,
  blinkPerSecond = 1,
  speed = 1,
  marginLeft = 0,
  className,
  style
}) {
  const frame = useCurrentFrame3();
  const { fps } = useVideoConfig2();
  const resolvedOpacity = opacity !== void 0 ? opacity : blink ? caretBlinkOpacity(frame, { fps, blinkPerSecond, speed }) : 1;
  return /* @__PURE__ */ jsx3(
    "span",
    {
      className,
      style: {
        display: "inline-block",
        flexShrink: 0,
        width,
        height,
        borderRadius: radius,
        background: color,
        opacity: resolvedOpacity,
        marginLeft,
        ...style
      }
    }
  );
}

// ../references/remocn/registry/remocn-ui/input/index.tsx
import { jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";
var FIELD_WIDTH = 320;
var SIZE_STYLES2 = {
  sm: { height: 36, padding: 12, fontSize: 13 },
  default: { height: 40, padding: 14, fontSize: 15 },
  lg: { height: 48, padding: 16, fontSize: 17 }
};
function inputStyleContext(theme) {
  return {
    idleBorder: theme.input,
    hoverBorder: mixOklch(theme.input, theme.foreground, 0.18),
    activeBorder: theme.ring,
    invalidBorder: theme.destructive,
    ring: mixOklch(theme.background, theme.ring, 0.5),
    invalidRing: mixOklch(theme.background, theme.destructive, 0.4),
    background: theme.background,
    hoverBackground: mixOklch(theme.background, theme.muted, 0.4),
    foreground: theme.foreground,
    mutedForeground: theme.mutedForeground
  };
}
function inputStyle(state, ctx) {
  switch (state) {
    case "hover":
      return {
        borderColor: ctx.hoverBorder,
        ringColor: ctx.ring,
        ringWidth: 0,
        background: ctx.hoverBackground,
        caretOpacity: 0,
        valueReveal: 0,
        placeholderOpacity: 1
      };
    case "active":
      return {
        borderColor: ctx.activeBorder,
        ringColor: ctx.ring,
        ringWidth: 3,
        background: ctx.background,
        caretOpacity: 1,
        valueReveal: 0,
        placeholderOpacity: 1
      };
    case "typing":
      return {
        borderColor: ctx.activeBorder,
        ringColor: ctx.ring,
        ringWidth: 3,
        background: ctx.background,
        caretOpacity: 1,
        valueReveal: 1,
        placeholderOpacity: 0
      };
    case "blur":
      return {
        borderColor: ctx.idleBorder,
        ringColor: ctx.ring,
        ringWidth: 0,
        background: ctx.background,
        caretOpacity: 0,
        valueReveal: 1,
        placeholderOpacity: 0
      };
    case "invalid":
      return {
        borderColor: ctx.invalidBorder,
        ringColor: ctx.invalidRing,
        ringWidth: 3,
        background: ctx.background,
        caretOpacity: 0,
        valueReveal: 1,
        placeholderOpacity: 0
      };
    default:
      return {
        borderColor: ctx.idleBorder,
        ringColor: ctx.ring,
        ringWidth: 0,
        background: ctx.background,
        caretOpacity: 0,
        valueReveal: 0,
        placeholderOpacity: 1
      };
  }
}
function Input({
  state = "idle",
  style,
  placeholder = "you@example.com",
  value = "remotion@remocn.dev",
  size = "default",
  theme: themeOverride,
  primary,
  fullWidth = false,
  className
}) {
  const theme = useRemocnTheme(
    { ...themeOverride, ...primary ? { primary } : {} },
    "light"
  );
  const sizeStyle = SIZE_STYLES2[size];
  const ctx = inputStyleContext(theme);
  const v = style ?? inputStyle(state, ctx);
  const revealed = revealedText(
    value,
    Math.round(value.length * v.valueReveal)
  );
  return /* @__PURE__ */ jsx4(
    "div",
    {
      style: {
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        fontFamily: "Geist, -apple-system, BlinkMacSystemFont, sans-serif"
      },
      children: /* @__PURE__ */ jsxs2(
        "div",
        {
          className,
          style: {
            position: "relative",
            display: "flex",
            alignItems: "center",
            width: fullWidth ? "100%" : FIELD_WIDTH,
            height: sizeStyle.height,
            padding: `0 ${sizeStyle.padding}px`,
            fontSize: sizeStyle.fontSize,
            letterSpacing: "-0.01em",
            background: v.background,
            border: `1px solid ${v.borderColor}`,
            borderRadius: theme.radius,
            boxShadow: `0 0 0 ${v.ringWidth}px ${v.ringColor}`
          },
          children: [
            /* @__PURE__ */ jsx4(
              "span",
              {
                style: {
                  position: "absolute",
                  left: sizeStyle.padding,
                  color: ctx.mutedForeground,
                  opacity: v.valueReveal > 0 ? 0 : v.placeholderOpacity,
                  pointerEvents: "none",
                  whiteSpace: "nowrap"
                },
                children: placeholder
              }
            ),
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", minWidth: 0 }, children: [
              /* @__PURE__ */ jsx4("span", { style: { whiteSpace: "nowrap", color: ctx.foreground }, children: revealed }),
              /* @__PURE__ */ jsx4(
                Caret,
                {
                  color: ctx.foreground,
                  height: Math.round(sizeStyle.fontSize * 1.1),
                  radius: 1,
                  opacity: v.caretOpacity,
                  marginLeft: revealed.length > 0 ? 4 : 0
                }
              )
            ] })
          ]
        }
      )
    }
  );
}

// ../references/remocn/registry/remocn-ui/skeleton-block/index.tsx
import { useCurrentFrame as useCurrentFrame4 } from "./isla/cuadros";
import { jsx as jsx5 } from "react/jsx-runtime";
var SWEEP_FRAMES = 60;
function SkeletonBlock({
  width = 120,
  height = 16,
  radius = 6,
  speed = 1,
  baseColor,
  highlightColor,
  flexShrink,
  className
}) {
  const theme = useRemocnTheme();
  const base = baseColor ?? theme.muted;
  const highlight = highlightColor ?? mixOklch(base, theme.foreground, 0.13);
  const frame = useCurrentFrame4() * speed;
  const progress = frame % SWEEP_FRAMES / SWEEP_FRAMES;
  const positionX = 100 - progress * 200;
  return /* @__PURE__ */ jsx5(
    "div",
    {
      className,
      style: {
        width,
        height,
        flexShrink,
        borderRadius: radius,
        background: `linear-gradient(90deg, ${base} 20%, ${highlight} 50%, ${base} 80%)`,
        backgroundSize: "200% 100%",
        backgroundPosition: `${positionX}% 0`
      }
    }
  );
}

// ../references/remocn/registry/remocn-ui/skeleton/index.tsx
import { jsx as jsx6, jsxs as jsxs3 } from "react/jsx-runtime";
function skeletonStyle(state) {
  switch (state) {
    case "loaded":
      return { skeletonOpacity: 0, contentOpacity: 1 };
    default:
      return { skeletonOpacity: 1, contentOpacity: 0 };
  }
}
function LayoutPlaceholder({
  layout,
  speed,
  baseColor
}) {
  const shimmer = { speed, baseColor };
  if (layout === "card") {
    return /* @__PURE__ */ jsxs3("div", { style: { display: "flex", gap: 14, alignItems: "center" }, children: [
      /* @__PURE__ */ jsx6(
        SkeletonBlock,
        {
          width: 48,
          height: 48,
          radius: 24,
          flexShrink: 0,
          ...shimmer
        }
      ),
      /* @__PURE__ */ jsxs3("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        /* @__PURE__ */ jsx6(SkeletonBlock, { width: 180, height: 14, ...shimmer }),
        /* @__PURE__ */ jsx6(SkeletonBlock, { width: 120, height: 14, ...shimmer })
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxs3("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
    /* @__PURE__ */ jsx6(SkeletonBlock, { width: 260, height: 14, ...shimmer }),
    /* @__PURE__ */ jsx6(SkeletonBlock, { width: 240, height: 14, ...shimmer }),
    /* @__PURE__ */ jsx6(SkeletonBlock, { width: 160, height: 14, ...shimmer })
  ] });
}
function Skeleton({
  state = "loading",
  style,
  children,
  placeholder,
  layout = "lines",
  speed,
  theme: themeOverride,
  className
}) {
  const theme = useRemocnTheme(themeOverride, "light");
  const v = style ?? skeletonStyle(state);
  const placeholderLayer = placeholder ?? /* @__PURE__ */ jsx6(LayoutPlaceholder, { layout, speed, baseColor: theme.muted });
  return /* @__PURE__ */ jsxs3(
    "div",
    {
      className,
      style: {
        position: "relative",
        display: "inline-block",
        fontFamily: "Geist, -apple-system, BlinkMacSystemFont, sans-serif"
      },
      children: [
        /* @__PURE__ */ jsx6("div", { style: { opacity: v.contentOpacity }, children }),
        /* @__PURE__ */ jsx6(
          "div",
          {
            style: {
              position: "absolute",
              inset: 0,
              opacity: v.skeletonOpacity,
              pointerEvents: "none"
            },
            children: placeholderLayer
          }
        )
      ]
    }
  );
}

// ../references/remocn/registry/remocn-ui/toast/index.tsx
import { jsx as jsx7, jsxs as jsxs4 } from "react/jsx-runtime";
var TOAST_WIDTH = 356;
function toastStyleContext(variant, theme) {
  if (variant === "success") return { iconColor: "oklch(0.6 0.17 150)" };
  if (variant === "error") return { iconColor: theme.destructive };
  return { iconColor: theme.mutedForeground };
}
function toastStyle(state) {
  switch (state) {
    case "visible":
      return { opacity: 1, translateY: 0, scale: 1 };
    default:
      return { opacity: 0, translateY: 16, scale: 0.97 };
  }
}
function ToastIcon({
  variant,
  color
}) {
  if (variant === "success") {
    return /* @__PURE__ */ jsxs4("svg", { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", children: [
      /* @__PURE__ */ jsx7("circle", { cx: "12", cy: "12", r: "9", stroke: color, strokeWidth: "2" }),
      /* @__PURE__ */ jsx7(
        "path",
        {
          d: "M8 12.5l2.6 2.6L16 9",
          stroke: color,
          strokeWidth: "2",
          strokeLinecap: "round",
          strokeLinejoin: "round"
        }
      )
    ] });
  }
  if (variant === "error") {
    return /* @__PURE__ */ jsxs4("svg", { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", children: [
      /* @__PURE__ */ jsx7("circle", { cx: "12", cy: "12", r: "9", stroke: color, strokeWidth: "2" }),
      /* @__PURE__ */ jsx7(
        "path",
        {
          d: "M12 7.5v5",
          stroke: color,
          strokeWidth: "2",
          strokeLinecap: "round"
        }
      ),
      /* @__PURE__ */ jsx7("circle", { cx: "12", cy: "16", r: "1.1", fill: color })
    ] });
  }
  return /* @__PURE__ */ jsxs4("svg", { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", children: [
    /* @__PURE__ */ jsx7("circle", { cx: "12", cy: "12", r: "9", stroke: color, strokeWidth: "2" }),
    /* @__PURE__ */ jsx7("path", { d: "M12 11v5", stroke: color, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx7("circle", { cx: "12", cy: "8", r: "1.1", fill: color })
  ] });
}
function Toast({
  state = "hidden",
  style,
  title,
  description,
  variant = "default",
  theme: themeOverride,
  className
}) {
  const theme = useRemocnTheme(themeOverride, "light");
  const ctx = toastStyleContext(variant, theme);
  const v = style ?? toastStyle(state);
  return /* @__PURE__ */ jsxs4(
    "div",
    {
      className,
      style: {
        display: "flex",
        alignItems: description ? "flex-start" : "center",
        gap: 12,
        width: TOAST_WIDTH,
        padding: "16px",
        background: theme.popover,
        color: theme.popoverForeground,
        border: `1px solid ${theme.border}`,
        borderRadius: theme.radius,
        boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
        opacity: v.opacity,
        transform: `translateY(${v.translateY}px) scale(${v.scale})`,
        transformOrigin: "bottom center",
        fontFamily: "Geist, -apple-system, BlinkMacSystemFont, sans-serif"
      },
      children: [
        /* @__PURE__ */ jsx7(
          "span",
          {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: description ? 1 : 0
            },
            children: /* @__PURE__ */ jsx7(ToastIcon, { variant, color: ctx.iconColor })
          }
        ),
        /* @__PURE__ */ jsxs4(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: 4,
              minWidth: 0
            },
            children: [
              /* @__PURE__ */ jsx7(
                "span",
                {
                  style: {
                    fontSize: 14,
                    fontWeight: 500,
                    lineHeight: 1.3,
                    letterSpacing: "-0.01em"
                  },
                  children: title
                }
              ),
              description !== void 0 && /* @__PURE__ */ jsx7(
                "span",
                {
                  style: {
                    fontSize: 13,
                    lineHeight: 1.4,
                    color: theme.mutedForeground
                  },
                  children: description
                }
              )
            ]
          }
        )
      ]
    }
  );
}

// ../references/remocn/registry/remocn-ui/button/use-button-transition.ts
var DEFAULT_DURATION = 8;
function tweenButtonStyle(a, b, t) {
  return {
    translateY: a.translateY + (b.translateY - a.translateY) * t,
    scale: a.scale + (b.scale - a.scale) * t,
    labelOpacity: a.labelOpacity + (b.labelOpacity - a.labelOpacity) * t,
    spinnerOpacity: a.spinnerOpacity + (b.spinnerOpacity - a.spinnerOpacity) * t,
    checkOpacity: a.checkOpacity + (b.checkOpacity - a.checkOpacity) * t,
    background: mixOklch(a.background, b.background, t)
  };
}
function useButtonTransition(steps, opts = {}) {
  const {
    variant = "default",
    theme: themeOverride,
    mode,
    primary,
    speed = 1,
    defaultDuration = DEFAULT_DURATION
  } = opts;
  const theme = useRemocnTheme(
    { ...themeOverride, ...primary ? { primary } : {} },
    mode
  );
  const ctx = buttonStyleContext(variant, theme);
  const { from, to, progress } = useStateTransition(
    steps,
    "idle",
    speed,
    defaultDuration
  );
  const t = easings.out(progress);
  return tweenButtonStyle(buttonStyle(from, ctx), buttonStyle(to, ctx), t);
}

// ../references/remocn/registry/remocn-ui/input/use-input-transition.ts
var DEFAULT_DURATION2 = 8;
function tweenInputStyle(a, b, t) {
  return {
    ringWidth: a.ringWidth + (b.ringWidth - a.ringWidth) * t,
    caretOpacity: a.caretOpacity + (b.caretOpacity - a.caretOpacity) * t,
    valueReveal: a.valueReveal + (b.valueReveal - a.valueReveal) * t,
    placeholderOpacity: a.placeholderOpacity + (b.placeholderOpacity - a.placeholderOpacity) * t,
    borderColor: mixOklch(a.borderColor, b.borderColor, t),
    ringColor: mixOklch(a.ringColor, b.ringColor, t),
    background: mixOklch(a.background, b.background, t)
  };
}
function useInputTransition(steps, opts = {}) {
  const {
    theme: themeOverride,
    mode,
    primary,
    speed = 1,
    defaultDuration = DEFAULT_DURATION2
  } = opts;
  const theme = useRemocnTheme(
    { ...themeOverride, ...primary ? { primary } : {} },
    mode
  );
  const ctx = inputStyleContext(theme);
  const { from, to, progress } = useStateTransition(
    steps,
    "idle",
    speed,
    defaultDuration
  );
  const t = easings.out(progress);
  return tweenInputStyle(inputStyle(from, ctx), inputStyle(to, ctx), t);
}

// ../references/remocn/registry/remocn-ui/skeleton/use-skeleton-transition.ts
var DEFAULT_DURATION3 = 12;
function tweenSkeletonStyle(a, b, t) {
  return {
    skeletonOpacity: a.skeletonOpacity + (b.skeletonOpacity - a.skeletonOpacity) * t,
    contentOpacity: a.contentOpacity + (b.contentOpacity - a.contentOpacity) * t
  };
}
function useSkeletonTransition(steps, opts = {}) {
  const { speed = 1, defaultDuration = DEFAULT_DURATION3 } = opts;
  const { from, to, progress } = useStateTransition(
    steps,
    "loading",
    speed,
    defaultDuration
  );
  const t = easings.out(progress);
  return tweenSkeletonStyle(skeletonStyle(from), skeletonStyle(to), t);
}

// ../references/remocn/registry/remocn-ui/toast/use-toast-transition.ts
var DEFAULT_DURATION4 = 12;
function tweenToastStyle(a, b, t) {
  return {
    opacity: a.opacity + (b.opacity - a.opacity) * t,
    translateY: a.translateY + (b.translateY - a.translateY) * t,
    scale: a.scale + (b.scale - a.scale) * t
  };
}
function useToastTransition(steps, opts = {}) {
  const { speed = 1, defaultDuration = DEFAULT_DURATION4 } = opts;
  const { from, to, progress } = useStateTransition(
    steps,
    "hidden",
    speed,
    defaultDuration
  );
  const t = easings.out(progress);
  return tweenToastStyle(toastStyle(from), toastStyle(to), t);
}

// ../references/remocn/registry/remocn-ui/ai-prompt-flow/index.tsx
import { jsx as jsx8, jsxs as jsxs5 } from "react/jsx-runtime";
var STAGE_W = 1280;
var PROMPT_W = 520;
var PROMPT_LEFT = (STAGE_W - PROMPT_W) / 2;
var PROMPT_TOP = 168;
var PROMPT_H = 92;
var BTN_W = 200;
var BTN_LEFT = (STAGE_W - BTN_W) / 2;
var BTN_TOP = 278;
var BTN_H = 64;
var ANSWER_W = 560;
var ANSWER_LEFT = (STAGE_W - ANSWER_W) / 2;
var ANSWER_TOP = 380;
var DEFAULT_ANSWER = [
  "The thread debates the Q3 roadmap: ship the editor first,",
  "defer billing to Q4, and pull the migration forward so",
  "infra is unblocked before the team scales next quarter."
];
function AiPromptFlow({
  prompt = "Summarize this thread",
  buttonLabel = "Generate",
  answerLines = DEFAULT_ANSWER,
  toastTitle = "Response ready",
  theme
}) {
  const resolved = useRemocnTheme(theme);
  const opts = { theme };
  const inputStyle2 = useInputTransition(
    [
      { at: 0, state: "active", duration: 1 },
      { at: 0, state: "typing", duration: 50 }
    ],
    opts
  );
  const buttonStyle2 = useButtonTransition(
    [
      { at: 52, state: "hover", duration: 6 },
      { at: 58, state: "press", duration: 4 },
      { at: 62, state: "loading", duration: 4 }
    ],
    opts
  );
  const skeletonStyle2 = useSkeletonTransition(
    [
      { at: 64, state: "loading", duration: 1 },
      { at: 150, state: "loaded", duration: 16 }
    ],
    {}
  );
  const panelOpacity = buttonStyle2.spinnerOpacity;
  const toastStyle2 = useToastTransition(
    [
      { at: 160, state: "visible", duration: 14 },
      { at: 220, state: "hidden", duration: 14 }
    ],
    {}
  );
  return /* @__PURE__ */ jsxs5(
    "div",
    {
      style: {
        position: "relative",
        width: "100%",
        height: "100%",
        background: "transparent"
      },
      children: [
        /* @__PURE__ */ jsx8(
          "div",
          {
            style: {
              position: "absolute",
              left: PROMPT_LEFT,
              top: PROMPT_TOP,
              width: PROMPT_W,
              height: PROMPT_H
            },
            children: /* @__PURE__ */ jsx8(
              Input,
              {
                placeholder: "Ask anything…",
                value: prompt,
                style: inputStyle2,
                theme
              }
            )
          }
        ),
        /* @__PURE__ */ jsx8(
          "div",
          {
            style: {
              position: "absolute",
              left: BTN_LEFT,
              top: BTN_TOP,
              width: BTN_W,
              height: BTN_H
            },
            children: /* @__PURE__ */ jsx8(Button, { label: buttonLabel, style: buttonStyle2, theme })
          }
        ),
        /* @__PURE__ */ jsx8(
          "div",
          {
            style: {
              position: "absolute",
              left: ANSWER_LEFT,
              top: ANSWER_TOP,
              width: ANSWER_W,
              display: "flex",
              justifyContent: "center",
              opacity: panelOpacity
            },
            children: /* @__PURE__ */ jsx8(
              Skeleton,
              {
                style: skeletonStyle2,
                theme,
                placeholder: /* @__PURE__ */ jsx8(
                  "div",
                  {
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                      width: ANSWER_W
                    },
                    children: answerLines.map((_, i) => /* @__PURE__ */ jsx8(
                      SkeletonBlock,
                      {
                        width: i === answerLines.length - 1 ? "70%" : "100%",
                        height: 18,
                        baseColor: resolved.muted
                      },
                      i
                    ))
                  }
                ),
                children: /* @__PURE__ */ jsx8(
                  "div",
                  {
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                      width: ANSWER_W,
                      fontFamily: "Geist, -apple-system, BlinkMacSystemFont, sans-serif",
                      fontSize: 18,
                      lineHeight: 1.45,
                      letterSpacing: "-0.01em",
                      color: resolved.foreground
                    },
                    children: answerLines.map((line, i) => /* @__PURE__ */ jsx8("span", { children: line }, i))
                  }
                )
              }
            )
          }
        ),
        /* @__PURE__ */ jsx8("div", { style: { position: "absolute", right: 32, bottom: 32 }, children: /* @__PURE__ */ jsx8(
          Toast,
          {
            title: toastTitle,
            variant: "success",
            style: toastStyle2,
            theme
          }
        ) })
      ]
    }
  );
}
export {
  AiPromptFlow
};
