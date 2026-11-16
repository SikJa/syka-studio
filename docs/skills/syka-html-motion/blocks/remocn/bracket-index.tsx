/*
 * Bracket Index: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/bracket-index
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Serif, JetBrainsMono -> Geist Mono, Manrope) y el cuadro lo da el playhead.
 * Indexed bracket labels step through words, then the brackets close around the product name.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BracketIndex as deRemocn } from "./bracket-index.remocn.js";

export const BracketIndexDef: DefRemocn = { name: "bracket-index", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Instrument Serif","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BracketIndexProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Prefix; por defecto "Motion for" */
  prefix?: string;
  /** Product; por defecto "remocn" */
  product?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): prefix, words, product, accent, theme, speed. */
export default function BracketIndex(props: IslaProps & { props?: BracketIndexProps }) {
  return <IslaReact def={BracketIndexDef} {...props} />;
}
