/*
 * Stat Sequence: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stat-sequence
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * Three large stats cut in one after another, then shrink together into a summary row.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { StatSequence as deRemocn } from "./stat-sequence.remocn.js";

export const StatSequenceDef: DefRemocn = { name: "stat-sequence", tipo: "componente", componente: deRemocn, fps: 30, frames: 170, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StatSequenceProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Eyebrow; por defecto "in numbers" */
  eyebrow?: string;
  /** Beat; por defecto 26; de 0 a 78 */
  beat?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): stats, name, eyebrow, logo, beat, accent, speed, theme. */
export default function StatSequence(props: IslaProps & { props?: StatSequenceProps }) {
  return <IslaReact def={StatSequenceDef} {...props} />;
}
