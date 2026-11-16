/*
 * Fraction Split: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/fraction-split
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * A bar of eight boxes splits into halves, quarters and eighths, then leaves one filled under a headline.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FractionSplit as deRemocn } from "./fraction-split.remocn.js";

export const FractionSplitDef: DefRemocn = { name: "fraction-split", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FractionSplitProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Line; por defecto "Renders in 1/8 the time." */
  line?: string;
  /** Highlight; por defecto "1/8" */
  highlight?: string;
  /** Accent piece; por defecto 0; de 0 a 10 */
  accentPiece?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): line, highlight, accentPiece, accent, theme, speed. */
export default function FractionSplit(props: IslaProps & { props?: FractionSplitProps }) {
  return <IslaReact def={FractionSplitDef} {...props} />;
}
