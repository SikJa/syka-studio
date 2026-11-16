/*
 * Ridgeline: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ridgeline
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * Stacked ridgeline distributions per year, the latest one lit in gradient with a 2.6x stat
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Ridgeline as deRemocn } from "./ridgeline.remocn.js";

export const RidgelineDef: DefRemocn = { name: "ridgeline", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Bricolage Grotesque"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RidgelineProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Highlight label; por defecto "With remocn" */
  highlightLabel?: string;
  /** Value; por defecto "2.6×" */
  value?: string;
  /** Caption; por defecto "more videos per team" */
  caption?: string;
  /** Axis label; por defecto "videos per team, per month" */
  axisLabel?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): labels, highlightLabel, value, caption, axisLabel, ticks, accent, speed, theme. */
export default function Ridgeline(props: IslaProps & { props?: RidgelineProps }) {
  return <IslaReact def={RidgelineDef} {...props} />;
}
