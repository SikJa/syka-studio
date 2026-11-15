/*
 * Tilt Settle List: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/tilt-settle-list
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Geist Mono) y el cuadro lo da el playhead.
 * A tilted player card settles beside a ranked list of top scenes
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { TiltSettleList as deRemocn } from "./tilt-settle-list.remocn.js";

export const TiltSettleListDef: DefRemocn = { name: "tilt-settle-list", tipo: "componente", componente: deRemocn, fps: 30, frames: 126, width: 1280, height: 720, fuentes: ["Figtree","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TiltSettleListProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Title; por defecto "Your top scenes" */
  title?: string;
  /** Hero title; por defecto "Zoom Blur" */
  heroTitle?: string;
  /** Hero meta; por defecto "Transition · 2.4k renders" */
  heroMeta?: string;
  /** Accent word; por defecto 1; de 0 a 10 */
  accentWord?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, accentWord, heroTitle, heroMeta, heroSrc, lines, rows, theme, accent, ink, ground, groundParams. */
export default function TiltSettleList(props: IslaProps & { props?: TiltSettleListProps }) {
  return <IslaGsh def={TiltSettleListDef} {...props} />;
}
