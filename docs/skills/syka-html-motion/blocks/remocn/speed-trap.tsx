/*
 * Speed Trap: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/speed-trap
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, Sora) y el cuadro lo da el playhead.
 * A speed readout locks on 348 km/h over a segmented bar with last year's marker and delta
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SpeedTrap as deRemocn } from "./speed-trap.remocn.js";

export const SpeedTrapDef: DefRemocn = { name: "speed-trap", tipo: "componente", componente: deRemocn, fps: 30, frames: 115, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope","Sora"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SpeedTrapProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Unit; por defecto "km/h" */
  unit?: string;
  /** Banner; por defecto "Top speed" */
  banner?: string;
  /** Previous label; por defecto "2025" */
  previousLabel?: string;
  /** Comparison; por defecto "vs last year" */
  comparison?: string;
  /** Label; por defecto "Speed trap · Sector 3" */
  label?: string;
  /** Value; por defecto 348; de 0 a 1044 */
  value?: number;
  /** Previous; por defecto 300; de 0 a 900 */
  previous?: number;
  /** Max; por defecto 360; de 0 a 1080 */
  max?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, previous, max, unit, banner, previousLabel, comparison, label, accent, theme, speed. */
export default function SpeedTrap(props: IslaProps & { props?: SpeedTrapProps }) {
  return <IslaReact def={SpeedTrapDef} {...props} />;
}
