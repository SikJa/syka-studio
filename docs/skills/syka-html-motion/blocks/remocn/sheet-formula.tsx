/*
 * Sheet Formula: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/sheet-formula
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Instrument Sans) y el cuadro lo da el playhead.
 * A spreadsheet types a formula, fills it down a column, then drops a bar chart onto the sheet.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { SheetFormula as deRemocn } from "./sheet-formula.remocn.js";

export const SheetFormulaDef: DefRemocn = { name: "sheet-formula", tipo: "componente", componente: deRemocn, fps: 30, frames: 290, width: 1280, height: 720, fuentes: ["Geist Mono","Instrument Sans"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SheetFormulaProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Formula; por defecto "=D2/C2" */
  formula?: string;
  /** Formula header; por defecto "ARPU" */
  formulaHeader?: string;
  /** Title; por defecto "Signups 2026" */
  title?: string;
  /** Chart title; por defecto "ARPU by month" */
  chartTitle?: string;
  /** Value format; por defecto "currency" */
  valueFormat?: "currency" | "percent" | "number";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): rows, formula, formulaHeader, valueFormat, title, chartTitle, theme, accent, speed, lines, ground, groundParams. */
export default function SheetFormula(props: IslaProps & { props?: SheetFormulaProps }) {
  return <IslaGsh def={SheetFormulaDef} {...props} />;
}
