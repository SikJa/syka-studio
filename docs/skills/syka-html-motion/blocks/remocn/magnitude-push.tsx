/*
 * Magnitude Push: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/magnitude-push
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * A figure grows digit by digit, each push zooming the camera out, then a caption lands beneath.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { MagnitudePush as deRemocn } from "./magnitude-push.remocn.js";

export const MagnitudePushDef: DefRemocn = { name: "magnitude-push", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MagnitudePushProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "1000" */
  value?: string;
  /** Suffix; por defecto "×" */
  suffix?: string;
  /** Label; por defecto "fewer keyframes to set by hand" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, suffix, label, accent, background, speed, theme. */
export default function MagnitudePush(props: IslaProps & { props?: MagnitudePushProps }) {
  return <IslaReact def={MagnitudePushDef} {...props} />;
}
