/*
 * Clock Sweep: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/clock-sweep
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, JetBrainsMono -> Geist Mono) y el cuadro lo da el playhead.
 * A clock hand sweeps a glowing wedge as the line From idea to video in 4 minutes appears
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ClockSweep as deRemocn } from "./clock-sweep.remocn.js";

export const ClockSweepDef: DefRemocn = { name: "clock-sweep", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ClockSweepProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Minutes; por defecto 4; de 0 a 12 */
  minutes?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): minutes, title, accent, theme, speed. */
export default function ClockSweep(props: IslaProps & { props?: ClockSweepProps }) {
  return <IslaReact def={ClockSweepDef} {...props} />;
}
