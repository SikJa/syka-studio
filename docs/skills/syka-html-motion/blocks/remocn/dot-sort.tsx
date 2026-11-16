/*
 * Dot Sort: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/dot-sort
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * Dots sort into rows by group, the logo row largest at 41%
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DotSort as deRemocn } from "./dot-sort.remocn.js";

export const DotSortDef: DefRemocn = { name: "dot-sort", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DotSortProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Highlight; por defecto 0; de 0 a 10 */
  highlight?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): groups, highlight, caption, accent, theme, speed. */
export default function DotSort(props: IslaProps & { props?: DotSortProps }) {
  return <IslaReact def={DotSortDef} {...props} />;
}
