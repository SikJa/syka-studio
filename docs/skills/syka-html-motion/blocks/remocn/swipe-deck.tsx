/*
 * Swipe Deck: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/swipe-deck
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Geist Mono, Instrument Serif) y el cuadro lo da el playhead.
 * A card deck is swiped right, left and up, then an It's a match modal lands with an install button.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { SwipeDeck as deRemocn } from "./swipe-deck.remocn.js";

export const SwipeDeckDef: DefRemocn = { name: "swipe-deck", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Figtree","Geist Mono","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SwipeDeckProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Match with; por defecto "remocn" */
  matchWith?: string;
  /** Initials; por defecto "MC" */
  initials?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): cards, matchWith, initials, lines, accent, speed, theme, ground, groundParams. */
export default function SwipeDeck(props: IslaProps & { props?: SwipeDeckProps }) {
  return <IslaGsh def={SwipeDeckDef} {...props} />;
}
