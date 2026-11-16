/*
 * Shot Clock: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/shot-clock
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (AzeretMono -> Geist Mono) y el cuadro lo da el playhead.
 * A shot clock counts down to 0.0 in red, then 'SHIPPED' lands 'at the buzzer'
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ShotClock as deRemocn } from "./shot-clock.remocn.js";

export const ShotClockDef: DefRemocn = { name: "shot-clock", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ShotClockProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Alarm; por defecto "#FF4433" */
  alarm?: string;
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Shipped" */
  title?: string;
  /** Subtitle; por defecto "at the buzzer" */
  subtitle?: string;
  /** Label; por defecto "Shot clock" */
  label?: string;
  /** Period; por defecto "Q4 · 00:24" */
  period?: string;
  /** From; por defecto 24; de 0 a 72 */
  from?: number;
  /** Tenths below; por defecto 5; de 0 a 15 */
  tenthsBelow?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): from, tenthsBelow, title, subtitle, label, period, alarm, accent, theme, speed. */
export default function ShotClock(props: IslaProps & { props?: ShotClockProps }) {
  return <IslaReact def={ShotClockDef} {...props} />;
}
