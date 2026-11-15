/*
 * Animated Bar Chart: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/animated-bar-chart
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Bars spring up from the baseline with a staggered cascade
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { AnimatedBarChart as deRemocn } from "./animated-bar-chart.remocn.js";

export const AnimatedBarChartDef: DefRemocn = { name: "animated-bar-chart", tipo: "componente", componente: deRemocn, fps: 30, frames: 90, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AnimatedBarChartProps = {
  /** Bar color; por defecto "#0ea5e9" */
  barColor?: string;
  /** Gap; por defecto 16; de 0 a 80 */
  gap?: number;
  /** Stagger frames; por defecto 6; de 0 a 30 */
  staggerFrames?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): data, labels, width, height, barColor, gap, staggerFrames, speed, className. */
export default function AnimatedBarChart(props: IslaProps & { props?: AnimatedBarChartProps }) {
  return <IslaReact def={AnimatedBarChartDef} {...props} />;
}
