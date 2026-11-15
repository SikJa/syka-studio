/*
 * Button to Card: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/button-to-card
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Hanken Grotesk) y el cuadro lo da el playhead.
 * A button expands into a store card row with product images, prices and status
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { ButtonToCard as deRemocn } from "./button-to-card.remocn.js";

export const ButtonToCardDef: DefRemocn = { name: "button-to-card", tipo: "componente", componente: deRemocn, fps: 30, frames: 162, width: 1280, height: 720, fuentes: ["Geist Mono","Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ButtonToCardProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#f2552c" */
  accent?: string;
  /** Button label; por defecto "Add an item" */
  buttonLabel?: string;
  /** Name; por defecto "Ceramic pitcher" */
  name?: string;
  /** Price; por defecto "$48.00" */
  price?: string;
  /** Store name; por defecto "Studio Goods" */
  storeName?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, buttonLabel, name, price, images, others, storeName, ground, groundParams. */
export default function ButtonToCard(props: IslaProps & { props?: ButtonToCardProps }) {
  return <IslaGsh def={ButtonToCardDef} {...props} />;
}
