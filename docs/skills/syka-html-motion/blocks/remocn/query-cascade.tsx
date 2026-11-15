/*
 * Query Cascade: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/query-cascade
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Manrope, SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * Search queries rush past in a blur until one lands in the search box and resolves into an answer.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { QueryCascade as deRemocn } from "./query-cascade.remocn.js";

export const QueryCascadeDef: DefRemocn = { name: "query-cascade", tipo: "componente", componente: deRemocn, fps: 30, frames: 170, width: 1280, height: 720, fuentes: ["Manrope","Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type QueryCascadeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Hero; por defecto "how to make a launch video" */
  hero?: string;
  /** Term; por defecto "launch video" */
  term?: string;
  /** Answer before; por defecto "Your" */
  answerBefore?: string;
  /** Answer after; por defecto "is ready." */
  answerAfter?: string;
  /** Show logo; por defecto true */
  showLogo?: boolean;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): queries, hero, term, answerBefore, answerAfter, showLogo, accent, theme, ground, groundParams, speed. */
export default function QueryCascade(props: IslaProps & { props?: QueryCascadeProps }) {
  return <IslaGsh def={QueryCascadeDef} {...props} />;
}
