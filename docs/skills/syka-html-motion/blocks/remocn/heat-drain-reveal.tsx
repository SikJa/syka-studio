/*
 * Heat Drain Reveal: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/heat-drain-reveal
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A glowing month calendar drains its heat into a dithered glow, then a chip highlights the launch day.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { HeatDrainReveal as deRemocn } from "./heat-drain-reveal.remocn.js";

export const HeatDrainRevealDef: DefRemocn = { name: "heat-drain-reveal", tipo: "componente", componente: deRemocn, fps: 30, frames: 126, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type HeatDrainRevealProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#ff7a2e" */
  accent?: string;
  /** Headline; por defecto "Plan the whole launch week." */
  headline?: string;
  /** Month label; por defecto "2026 / 11" */
  monthLabel?: string;
  /** First day; por defecto 26; de 0 a 78 */
  firstDay?: number;
  /** Days in prev month; por defecto 31; de 0 a 93 */
  daysInPrevMonth?: number;
  /** Days in month; por defecto 30; de 0 a 90 */
  daysInMonth?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, heat, accent, headline, monthLabel, firstDay, daysInPrevMonth, daysInMonth, events, upcoming, ground, groundParams. */
export default function HeatDrainReveal(props: IslaProps & { props?: HeatDrainRevealProps }) {
  return <IslaGsh def={HeatDrainRevealDef} {...props} />;
}
