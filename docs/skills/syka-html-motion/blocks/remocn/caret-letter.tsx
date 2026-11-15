/*
 * Caret Letter: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/caret-letter
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (InterTight -> Inter) y el cuadro lo da el playhead.
 * A blinking caret types a word, then slides in and morphs into the missing letter
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CaretLetter as deRemocn } from "./caret-letter.remocn.js";

export const CaretLetterDef: DefRemocn = { name: "caret-letter", tipo: "componente", componente: deRemocn, fps: 30, frames: 225, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CaretLetterProps = {
  /** Theme; por defecto "light" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Word; por defecto "launch" */
  word?: string;
  /** Subline; por defecto "Animated components for your next release." */
  subline?: string;
  /** Stem index; por defecto 0; de 0 a 10 */
  stemIndex?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): word, stemIndex, subline, accent, theme, speed. */
export default function CaretLetter(props: IslaProps & { props?: CaretLetterProps }) {
  return <IslaReact def={CaretLetterDef} {...props} />;
}
