/*
 * Sparkline Thread: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/sparkline-thread
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A glowing sparkline climbs to a point while +212% counts up beside it
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SparklineThread as deRemocn } from "./sparkline-thread.remocn.js";

export const SparklineThreadDef: DefRemocn = { name: "sparkline-thread", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SparklineThreadProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Metric; por defecto "+212%" */
  metric?: string;
  /** Label; por defecto "weekly renders" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): values, metric, label, accent, speed, theme. */
export default function SparklineThread(props: IslaProps & { props?: SparklineThreadProps }) {
  return <IslaReact def={SparklineThreadDef} {...props} />;
}
