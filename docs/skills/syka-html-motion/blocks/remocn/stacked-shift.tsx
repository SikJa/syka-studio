/*
 * Stacked Shift: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stacked-shift
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Figtree, Manrope, Newsreader -> Instrument Serif) y el cuadro lo da el playhead.
 * A stacked share bar shifts over the years until the logo series reaches 52%
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { StackedShift as deRemocn } from "./stacked-shift.remocn.js";

export const StackedShiftDef: DefRemocn = { name: "stacked-shift", tipo: "componente", componente: deRemocn, fps: 30, frames: 178, width: 1280, height: 720, fuentes: ["Figtree","Manrope","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StackedShiftProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Caption; por defecto "of launch videos" */
  caption?: string;
  /** Highlight; por defecto 0; de 0 a 10 */
  highlight?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): series, years, highlight, caption, accent, theme, speed. */
export default function StackedShift(props: IslaProps & { props?: StackedShiftProps }) {
  return <IslaReact def={StackedShiftDef} {...props} />;
}
