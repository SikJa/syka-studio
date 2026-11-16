/*
 * Flow Arrow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/flow-arrow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Space Grotesk) y el cuadro lo da el playhead.
 * A dotted gradient arrow zigzags upward beside a 3x growth stat
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FlowArrow as deRemocn } from "./flow-arrow.remocn.js";

export const FlowArrowDef: DefRemocn = { name: "flow-arrow", tipo: "componente", componente: deRemocn, fps: 30, frames: 155, width: 1280, height: 720, fuentes: ["Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FlowArrowProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Metric; por defecto "3×" */
  metric?: string;
  /** Label; por defecto "faster growth" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): metric, label, accent, theme, speed. */
export default function FlowArrow(props: IslaProps & { props?: FlowArrowProps }) {
  return <IslaReact def={FlowArrowDef} {...props} />;
}
