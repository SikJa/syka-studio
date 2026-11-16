/*
 * Ruler Scrub: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ruler-scrub
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A ruler scrubs past ticks until the year 2026 lands in a gradient numeral
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RulerScrub as deRemocn } from "./ruler-scrub.remocn.js";

export const RulerScrubDef: DefRemocn = { name: "ruler-scrub", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RulerScrubProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Format; por defecto "{value}" */
  format?: string;
  /** Label; por defecto "The year launch videos became code" */
  label?: string;
  /** From; por defecto 2012; de 0 a 6036 */
  from?: number;
  /** To; por defecto 2026; de 0 a 6078 */
  to?: number;
  /** Step; por defecto 1; de 0 a 10 */
  step?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): from, to, step, format, label, accent, theme, speed. */
export default function RulerScrub(props: IslaProps & { props?: RulerScrubProps }) {
  return <IslaReact def={RulerScrubDef} {...props} />;
}
