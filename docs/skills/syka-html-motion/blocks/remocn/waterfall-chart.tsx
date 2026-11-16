/*
 * Waterfall Chart: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/waterfall-chart
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans) y el cuadro lo da el playhead.
 * A revenue waterfall steps through gains and losses into a gradient total of $84k MRR
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { WaterfallChart as deRemocn } from "./waterfall-chart.remocn.js";

export const WaterfallChartDef: DefRemocn = { name: "waterfall-chart", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Sans"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type WaterfallChartProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Total label; por defecto "MRR" */
  totalLabel?: string;
  /** Title; por defecto "Net revenue, Q3" */
  title?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): start, steps, totalLabel, title, format, accent, theme, speed. */
export default function WaterfallChart(props: IslaProps & { props?: WaterfallChartProps }) {
  return <IslaReact def={WaterfallChartDef} {...props} />;
}
