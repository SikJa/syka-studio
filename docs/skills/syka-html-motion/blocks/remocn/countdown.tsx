/*
 * Countdown: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/countdown
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque, Manrope) y el cuadro lo da el playhead.
 * A monumental countdown numeral inside a ring resolves into a Live lockup
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Countdown as deRemocn } from "./countdown.remocn.js";

export const CountdownDef: DefRemocn = { name: "countdown", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Bricolage Grotesque","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CountdownProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Final label; por defecto "Live" */
  finalLabel?: string;
  /** Caption; por defecto "remocn 2.0" */
  caption?: string;
  /** Indicator; por defecto true */
  indicator?: boolean;
  /** From; por defecto 3; de 0 a 10 */
  from?: number;
  /** Beat; por defecto 20; de 0 a 60 */
  beat?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): from, finalLabel, indicator, caption, logo, beat, accent, speed, theme. */
export default function Countdown(props: IslaProps & { props?: CountdownProps }) {
  return <IslaReact def={CountdownDef} {...props} />;
}
