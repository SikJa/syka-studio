/*
 * Slope Chart: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/slope-chart
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif) y el cuadro lo da el playhead.
 * A slope chart draws before/after lines, the hero line rising to a 6.8x stat
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SlopeChart as deRemocn } from "./slope-chart.remocn.js";

export const SlopeChartDef: DefRemocn = { name: "slope-chart", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SlopeChartProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "6.8×" */
  value?: string;
  /** Label; por defecto "more launch videos shipped" */
  label?: string;
  /** Before label; por defecto "Before" */
  beforeLabel?: string;
  /** After label; por defecto "After" */
  afterLabel?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): lines, highlight, value, label, beforeLabel, afterLabel, accent, speed, theme. */
export default function SlopeChart(props: IslaProps & { props?: SlopeChartProps }) {
  return <IslaReact def={SlopeChartDef} {...props} />;
}
