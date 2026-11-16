/*
 * Figure Reels: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/figure-reels
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Manrope) y el cuadro lo da el playhead.
 * A figure rolls up like an odometer between two scrolling image reels, then a label and mark fade in.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { FigureReels as deRemocn } from "./figure-reels.remocn.js";

export const FigureReelsDef: DefRemocn = { name: "figure-reels", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Figtree","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FigureReelsProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "$" */
  prefix?: string;
  /** Suffix; por defecto "M" */
  suffix?: string;
  /** Label; por defecto "Announcing" */
  label?: string;
  /** From; por defecto 396; de 0 a 1188 */
  from?: number;
  /** To; por defecto 400; de 0 a 1200 */
  to?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): from, to, prefix, suffix, label, images, accent, ink, background, theme, ground, groundParams. */
export default function FigureReels(props: IslaProps & { props?: FigureReelsProps }) {
  return <IslaGsh def={FigureReelsDef} {...props} />;
}
