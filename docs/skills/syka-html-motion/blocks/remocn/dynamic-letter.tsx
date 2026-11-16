/*
 * Dynamic Letter: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/dynamic-letter
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * One letter of the wordmark cuts through shape treatments on the beat, then lands on a final style.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DynamicLetter as deRemocn } from "./dynamic-letter.remocn.js";

export const DynamicLetterDef: DefRemocn = { name: "dynamic-letter", tipo: "componente", componente: deRemocn, fps: 30, frames: 110, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DynamicLetterProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Text; por defecto "emocn" */
  text?: string;
  /** Final; por defecto "overflow" */
  final?: string;
  /** Beat; por defecto 8; de 0 a 24 */
  beat?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): text, letterIndex, variants, final, beat, accent, theme, speed. */
export default function DynamicLetter(props: IslaProps & { props?: DynamicLetterProps }) {
  return <IslaReact def={DynamicLetterDef} {...props} />;
}
