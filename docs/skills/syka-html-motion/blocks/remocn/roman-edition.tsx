/*
 * Roman Edition: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/roman-edition
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Archivo -> Inter) y el cuadro lo da el playhead.
 * A giant Roman numeral counts up on a colored band under an edition header, then a tagline lands.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RomanEdition as deRemocn } from "./roman-edition.remocn.js";

export const RomanEditionDef: DefRemocn = { name: "roman-edition", tipo: "componente", componente: deRemocn, fps: 30, frames: 160, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RomanEditionProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Eyebrow; por defecto "Launch Week" */
  eyebrow?: string;
  /** Tagline; por defecto "Five days of new scenes, one every morning." */
  tagline?: string;
  /** Show number; por defecto true */
  showNumber?: boolean;
  /** Value; por defecto 14; de 0 a 42 */
  value?: number;
  /** From; por defecto 1; de 0 a 10 */
  from?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, eyebrow, tagline, showNumber, accent, background, speed, theme. */
export default function RomanEdition(props: IslaProps & { props?: RomanEditionProps }) {
  return <IslaReact def={RomanEditionDef} {...props} />;
}
