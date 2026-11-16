/*
 * Figure to Label: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/figure-to-label
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Manrope, Onest) y el cuadro lo da el playhead.
 * A halftone-dot figure resolves on a ruled card, then collapses so a label word types out beside it.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { FigureToLabel as deRemocn } from "./figure-to-label.remocn.js";

export const FigureToLabelDef: DefRemocn = { name: "figure-to-label", tipo: "componente", componente: deRemocn, fps: 30, frames: 138, width: 1280, height: 720, fuentes: ["Manrope","Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FigureToLabelProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Value; por defecto "$6.4B" */
  value?: string;
  /** Word; por defecto "valuation" */
  word?: string;
  /** Eyebrow; por defecto "" */
  eyebrow?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, word, eyebrow, accent, ink, background, theme, ground, groundParams. */
export default function FigureToLabel(props: IslaProps & { props?: FigureToLabelProps }) {
  return <IslaGsh def={FigureToLabelDef} {...props} />;
}
