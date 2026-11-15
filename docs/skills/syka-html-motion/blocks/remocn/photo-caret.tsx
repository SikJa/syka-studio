/*
 * Photo Caret: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/photo-caret
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Instrument Serif) y el cuadro lo da el playhead.
 * A multi-line headline types word by word with a hopping caret while product photos float around it.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { PhotoCaret as deRemocn } from "./photo-caret.remocn.js";

export const PhotoCaretDef: DefRemocn = { name: "photo-caret", tipo: "componente", componente: deRemocn, fps: 30, frames: 126, width: 1280, height: 720, fuentes: ["Figtree","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PhotoCaretProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Text; por defecto "Your launch, / your name / on it." */
  text?: string;
  /** Accent word; por defecto "it." */
  accentWord?: string;
  /** First step; por defecto 12; de 0 a 36 */
  firstStep?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): text, accentWord, src, images, accent, ink, theme, ground, groundParams, firstStep. */
export default function PhotoCaret(props: IslaProps & { props?: PhotoCaretProps }) {
  return <IslaGsh def={PhotoCaretDef} {...props} />;
}
