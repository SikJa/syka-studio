/*
 * Area Compare: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/area-compare
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * Two discs compare bundle sizes while 14x smaller settles in big type
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { AreaCompare as deRemocn } from "./area-compare.remocn.js";

export const AreaCompareDef: DefRemocn = { name: "area-compare", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AreaCompareProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "Bundle size" */
  label?: string;
  /** Before; por defecto "Before" */
  before?: string;
  /** After; por defecto "remocn" */
  after?: string;
  /** Unit; por defecto "KB" */
  unit?: string;
  /** Verdict; por defecto "smaller" */
  verdict?: string;
  /** Shape; por defecto "circle" */
  shape?: "circle" | "square";
  /** Before value; por defecto 1200; de 0 a 3600 */
  beforeValue?: number;
  /** After value; por defecto 84; de 0 a 252 */
  afterValue?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): label, before, after, beforeValue, afterValue, unit, verdict, shape, accent, theme, speed. */
export default function AreaCompare(props: IslaProps & { props?: AreaCompareProps }) {
  return <IslaReact def={AreaCompareDef} {...props} />;
}
