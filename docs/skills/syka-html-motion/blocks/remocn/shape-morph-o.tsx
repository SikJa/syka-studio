/*
 * Shape Morph O: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/shape-morph-o
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope) y el cuadro lo da el playhead.
 * A shape morphs through several forms, then lands as the O of the wordmark beside the R mark.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ShapeMorphO as deRemocn } from "./shape-morph-o.remocn.js";

export const ShapeMorphODef: DefRemocn = { name: "shape-morph-o", tipo: "componente", componente: deRemocn, fps: 30, frames: 160, width: 1280, height: 720, fuentes: ["Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ShapeMorphOProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Word; por defecto "remocn" */
  word?: string;
  /** Mark; por defecto true */
  mark?: boolean;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): word, mark, accent, theme, speed. */
export default function ShapeMorphO(props: IslaProps & { props?: ShapeMorphOProps }) {
  return <IslaReact def={ShapeMorphODef} {...props} />;
}
