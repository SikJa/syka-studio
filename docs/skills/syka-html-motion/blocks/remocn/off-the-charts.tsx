/*
 * Off The Charts: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/off-the-charts
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * Quarterly bars climb until the last one breaks its axis and overshoots the target at 260%
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { OffTheCharts as deRemocn } from "./off-the-charts.remocn.js";

export const OffTheChartsDef: DefRemocn = { name: "off-the-charts", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Bricolage Grotesque"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type OffTheChartsProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Unit; por defecto "%" */
  unit?: string;
  /** Target label; por defecto "Target" */
  targetLabel?: string;
  /** Caption; por defecto "of the Q4 target" */
  caption?: string;
  /** Target; por defecto 100; de 0 a 300 */
  target?: number;
  /** Max; por defecto 150; de 0 a 450 */
  max?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): data, accentIndex, target, max, unit, targetLabel, value, caption, accent, speed, theme. */
export default function OffTheCharts(props: IslaProps & { props?: OffTheChartsProps }) {
  return <IslaReact def={OffTheChartsDef} {...props} />;
}
