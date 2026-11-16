/*
 * Spec Sheet: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/spec-sheet
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A spec table with hairline rows reveals values in turn, then one row expands to feature its value.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SpecSheet as deRemocn } from "./spec-sheet.remocn.js";

export const SpecSheetDef: DefRemocn = { name: "spec-sheet", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SpecSheetProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Tech specs" */
  title?: string;
  /** Name; por defecto "3.0" */
  name?: string;
  /** Highlight; por defecto 3; de 0 a 10 */
  highlight?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): rows, highlight, title, name, logo, accent, theme, speed. */
export default function SpecSheet(props: IslaProps & { props?: SpecSheetProps }) {
  return <IslaReact def={SpecSheetDef} {...props} />;
}
