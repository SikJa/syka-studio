/*
 * Chord Ring: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/chord-ring
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * Chords link a ring of integration names around a glowing center that reads a caption
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ChordRing as deRemocn } from "./chord-ring.remocn.js";

export const ChordRingDef: DefRemocn = { name: "chord-ring", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ChordRingProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Caption; por defecto "Connects to everything" */
  caption?: string;
  /** Brand index; por defecto 0; de 0 a 10 */
  brandIndex?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): segments, brandIndex, caption, accent, theme, speed. */
export default function ChordRing(props: IslaProps & { props?: ChordRingProps }) {
  return <IslaReact def={ChordRingDef} {...props} />;
}
