/*
 * Dumbbell Shift: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/dumbbell-shift
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope, SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * Dumbbell rows slide their before and after dots apart, with a +16 summary
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DumbbellShift as deRemocn } from "./dumbbell-shift.remocn.js";

export const DumbbellShiftDef: DefRemocn = { name: "dumbbell-shift", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Manrope","Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DumbbellShiftProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Before label; por defecto "Before" */
  beforeLabel?: string;
  /** After label; por defecto "With remocn" */
  afterLabel?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): rows, beforeLabel, afterLabel, summaryCaption, max, accent, theme, speed. */
export default function DumbbellShift(props: IslaProps & { props?: DumbbellShiftProps }) {
  return <IslaReact def={DumbbellShiftDef} {...props} />;
}
