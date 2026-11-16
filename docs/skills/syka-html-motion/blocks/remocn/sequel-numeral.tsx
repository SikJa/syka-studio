/*
 * Sequel Numeral: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/sequel-numeral
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope, Rubik -> Inter) y el cuadro lo da el playhead.
 * The wordmark opens beside a giant numeral that drops in and grows, with a part-two tagline.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SequelNumeral as deRemocn } from "./sequel-numeral.remocn.js";

export const SequelNumeralDef: DefRemocn = { name: "sequel-numeral", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Manrope","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SequelNumeralProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Name; por defecto "remocn" */
  name?: string;
  /** Numeral; por defecto "2" */
  numeral?: string;
  /** Tagline; por defecto "Part two. Out now." */
  tagline?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): name, numeral, tagline, accent, background, speed, theme. */
export default function SequelNumeral(props: IslaProps & { props?: SequelNumeralProps }) {
  return <IslaReact def={SequelNumeralDef} {...props} />;
}
