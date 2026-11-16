/*
 * Radial Bars: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/radial-bars
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * Bars around a dial sweep up to a peak while the center figure counts up with a label.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RadialBars as deRemocn } from "./radial-bars.remocn.js";

export const RadialBarsDef: DefRemocn = { name: "radial-bars", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RadialBarsProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "2.4M" */
  value?: string;
  /** Label; por defecto "renders in the peak hour" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): values, highlight, value, label, ticks, accent, theme, speed. */
export default function RadialBars(props: IslaProps & { props?: RadialBarsProps }) {
  return <IslaReact def={RadialBarsDef} {...props} />;
}
