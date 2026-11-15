/*
 * Push Through: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/push-through
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */
"use client";

// ../references/remocn/registry/remocn/push-through/index.tsx
import { AbsoluteFill, Easing, interpolate } from "./isla/cuadros";
import { jsx } from "react/jsx-runtime";
var clampOpts = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp"
};
var PushThroughPresentation = ({
  children,
  presentationProgress,
  presentationDirection,
  passedProps
}) => {
  const { zoom = 2.4, blur = 14 } = passedProps;
  const entering = presentationDirection === "entering";
  const p = presentationProgress;
  if (!entering) {
    const exitStyle = {
      opacity: interpolate(p, [0.4, 0.62], [1, 0], {
        ...clampOpts,
        easing: Easing.bezier(0.42, 0, 0.58, 1)
      }),
      scale: `${interpolate(p, [0, 0.65], [1, zoom], {
        ...clampOpts,
        easing: Easing.in(Easing.cubic)
      })}`,
      filter: `blur(${interpolate(p, [0.15, 0.6], [0, blur], clampOpts)}px)`
    };
    return /* @__PURE__ */ jsx(AbsoluteFill, { style: exitStyle, children });
  }
  const childStyle = {
    opacity: interpolate(p, [0.3, 0.5], [0, 1], clampOpts),
    scale: `${interpolate(p, [0.3, 0.88, 1], [0.68, 1.02, 1], {
      ...clampOpts,
      easing: Easing.out(Easing.cubic)
    })}`,
    filter: `blur(${interpolate(p, [0.3, 0.75], [blur * 0.7, 0], clampOpts)}px)`
  };
  return /* @__PURE__ */ jsx(AbsoluteFill, { style: childStyle, children });
};
function pushThrough(props = {}) {
  return {
    component: PushThroughPresentation,
    props
  };
}
export {
  pushThrough
};
