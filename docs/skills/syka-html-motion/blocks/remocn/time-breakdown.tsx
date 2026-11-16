/*
 * Time Breakdown: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/time-breakdown
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope, SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * A segmented time bar shrinks while 56% less time per video counts up
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TimeBreakdown as deRemocn } from "./time-breakdown.remocn.js";

export const TimeBreakdownDef: DefRemocn = { name: "time-breakdown", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Manrope","Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TimeBreakdownProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Where the time goes" */
  title?: string;
  /** Before label; por defecto "Before" */
  beforeLabel?: string;
  /** After label; por defecto "With remocn" */
  afterLabel?: string;
  /** Caption; por defecto "less time per video" */
  caption?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): before, after, title, beforeLabel, afterLabel, caption, accent, theme, speed. */
export default function TimeBreakdown(props: IslaProps & { props?: TimeBreakdownProps }) {
  return <IslaReact def={TimeBreakdownDef} {...props} />;
}
