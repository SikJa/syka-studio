/*
 * Launch Days: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/launch-days
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk, JetBrainsMono -> Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A strip of day panels rises, then one widens into a big numbered card with its title and description.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { LaunchDays as deRemocn } from "./launch-days.remocn.js";

export const LaunchDaysDef: DefRemocn = { name: "launch-days", tipo: "componente", componente: deRemocn, fps: 30, frames: 105, width: 1280, height: 720, fuentes: ["Hanken Grotesk","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LaunchDaysProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Week; por defecto "Launch Week 01" */
  week?: string;
  /** Label; por defecto "New today" */
  label?: string;
  /** Reveal upcoming; por defecto false */
  revealUpcoming?: boolean;
  /** Active; por defecto 2; de 0 a 10 */
  active?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): week, label, days, active, from, revealUpcoming, logo, accent, background, speed, theme, ground, groundParams. */
export default function LaunchDays(props: IslaProps & { props?: LaunchDaysProps }) {
  return <IslaGsh def={LaunchDaysDef} {...props} />;
}
