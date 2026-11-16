/*
 * Distribution Shift: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/distribution-shift
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (JetBrainsMono -> Geist Mono, Space Grotesk) y el cuadro lo da el playhead.
 * A latency distribution curve collapses left while 120ms and -86% appear
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DistributionShift as deRemocn } from "./distribution-shift.remocn.js";

export const DistributionShiftDef: DefRemocn = { name: "distribution-shift", tipo: "componente", componente: deRemocn, fps: 30, frames: 170, width: 1280, height: 720, fuentes: ["Geist Mono","Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DistributionShiftProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Unit; por defecto "ms" */
  unit?: string;
  /** Label; por defecto "p99 latency" */
  label?: string;
  /** Before; por defecto 840; de 0 a 2520 */
  before?: number;
  /** After; por defecto 120; de 0 a 360 */
  after?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): before, after, unit, label, accent, theme, speed. */
export default function DistributionShift(props: IslaProps & { props?: DistributionShiftProps }) {
  return <IslaReact def={DistributionShiftDef} {...props} />;
}
