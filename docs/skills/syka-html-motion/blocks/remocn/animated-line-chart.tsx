/*
 * Animated Line Chart: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/animated-line-chart
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A line chart whose path draws on from left to right
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { AnimatedLineChart as deRemocn } from "./animated-line-chart.remocn.js";

export const AnimatedLineChartDef: DefRemocn = { name: "animated-line-chart", tipo: "componente", componente: deRemocn, fps: 30, frames: 90, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AnimatedLineChartProps = {
  /** Stroke color; por defecto "#22c55e" */
  strokeColor?: string;
  /** Stroke width; por defecto 4; de 1 a 16 */
  strokeWidth?: number;
  /** Grid color; por defecto "#27272a" */
  gridColor?: string;
  /** Show leading dot; por defecto true */
  showDot?: boolean;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): data, width, height, strokeColor, strokeWidth, gridColor, showDot, speed, className. */
export default function AnimatedLineChart(props: IslaProps & { props?: AnimatedLineChartProps }) {
  return <IslaReact def={AnimatedLineChartDef} {...props} />;
}
