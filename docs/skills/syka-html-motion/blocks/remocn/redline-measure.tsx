/*
 * Redline Measure: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/redline-measure
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Spacing and size redlines draw over a UI one by one, each value popping on once its line lands
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RedlineMeasure as deRemocn } from "./redline-measure.remocn.js";

export const RedlineMeasureDef: DefRemocn = { name: "redline-measure", tipo: "componente", componente: deRemocn, fps: 30, frames: 90, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RedlineMeasureProps = {
  /** Marks; por defecto "#FB3748" */
  color?: string;
  /** Background; por defecto "#EDEDEF" */
  background?: string;
  /** Dim UI; por defecto 0.18; de 0 a 0.6 */
  dim?: number;
  /** Stagger; por defecto 5; de 1 a 12 */
  stagger?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): children, measures, radii, color, background, dim, stagger, speed. */
export default function RedlineMeasure(props: IslaProps & { props?: RedlineMeasureProps }) {
  return <IslaReact def={RedlineMeasureDef} {...props} />;
}
