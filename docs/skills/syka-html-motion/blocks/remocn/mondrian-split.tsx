/*
 * Mondrian Split: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/mondrian-split
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Black lines cut the frame into a De Stijl grid, primaries fill the cells, the grid reflows like rubber, and one cell grows until it is the frame
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { MondrianSplit as deRemocn } from "./mondrian-split.remocn.js";

export const MondrianSplitDef: DefRemocn = { name: "mondrian-split", tipo: "componente", componente: deRemocn, fps: 30, frames: 145, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MondrianSplitProps = {
  /** Seed; por defecto 7; de 1 a 99 */
  seed?: number;
  /** Splits; por defecto 7; de 3 a 12 */
  splits?: number;
  /** Line weight; por defecto 14; de 4 a 32 */
  lineWeight?: number;
  /** Expanding cell (0 is the largest); por defecto 0; de 0 a 12 */
  expandCell?: number;
  /** Lines; por defecto "#121212" */
  lineColor?: string;
  /** Red; por defecto "#d62d20" */
  redColor?: string;
  /** Yellow; por defecto "#f4c20d" */
  yellowColor?: string;
  /** Blue; por defecto "#1f4e9e" */
  blueColor?: string;
  /** Expanding cell color; por defecto "#d62d20" */
  fieldColor?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): children, seed, splits, lineWeight, expandCell, lineColor, redColor, yellowColor, blueColor, fieldColor, speed, className. */
export default function MondrianSplit(props: IslaProps & { props?: MondrianSplitProps }) {
  return <IslaReact def={MondrianSplitDef} {...props} />;
}
