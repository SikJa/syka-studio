/*
 * Bento Build: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/bento-build
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A bento grid of feature tiles builds in, then spotlights chosen tiles one at a time.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { BentoBuild as deRemocn } from "./bento-build.remocn.js";

export const BentoBuildDef: DefRemocn = { name: "bento-build", tipo: "componente", componente: deRemocn, fps: 30, frames: 170, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BentoBuildProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Eyebrow; por defecto "Features" */
  eyebrow?: string;
  /** Heading; por defecto "Everything a launch video needs." */
  heading?: string;
  /** Columns; por defecto 4; de 0 a 12 */
  columns?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): tiles, highlightOrder, eyebrow, heading, columns, theme, accent, speed, ground, groundParams. */
export default function BentoBuild(props: IslaProps & { props?: BentoBuildProps }) {
  return <IslaGsh def={BentoBuildDef} {...props} />;
}
