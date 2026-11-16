/*
 * Timing Tower: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/timing-tower
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, Saira -> Inter) y el cuadro lo da el playhead.
 * A racing timing tower reorders lap by lap until the hero reaches P1, then settles into a poster with the gap.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TimingTower as deRemocn } from "./timing-tower.remocn.js";

export const TimingTowerDef: DefRemocn = { name: "timing-tower", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TimingTowerProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Code; por defecto "RMC" */
  code?: string;
  /** Interval; por defecto "+12.408" */
  interval?: string;
  /** Interval label; por defecto "Gap to P2" */
  intervalLabel?: string;
  /** Lap; por defecto 41; de 0 a 123 */
  lap?: number;
  /** Laps; por defecto 58; de 0 a 174 */
  laps?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): code, field, lap, laps, interval, intervalLabel, accent, theme, speed. */
export default function TimingTower(props: IslaProps & { props?: TimingTowerProps }) {
  return <IslaReact def={TimingTowerDef} {...props} />;
}
