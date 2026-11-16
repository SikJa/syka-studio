/*
 * Word Burst Cards: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/word-burst-cards
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk, Manrope) y el cuadro lo da el playhead.
 * A headline bursts word by word into floating cards and photos, then the logo and caption land.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { WordBurstCards as deRemocn } from "./word-burst-cards.remocn.js";

export const WordBurstCardsDef: DefRemocn = { name: "word-burst-cards", tipo: "componente", componente: deRemocn, fps: 30, frames: 126, width: 1280, height: 720, fuentes: ["Hanken Grotesk","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type WordBurstCardsProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Line; por defecto "Every screen you built, in motion" */
  line?: string;
  /** Caption; por defecto "Launch films from your product" */
  caption?: string;
  /** Reverse; por defecto false */
  reverse?: boolean;
  /** Show logo; por defecto true */
  showLogo?: boolean;
  /** Seed; por defecto 3; de 0 a 10 */
  seed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): line, caption, images, accent, ink, theme, ground, groundParams, reverse, burstAt, showLogo, seed. */
export default function WordBurstCards(props: IslaProps & { props?: WordBurstCardsProps }) {
  return <IslaGsh def={WordBurstCardsDef} {...props} />;
}
