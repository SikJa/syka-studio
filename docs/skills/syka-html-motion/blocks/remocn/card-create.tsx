/*
 * Card Create: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/card-create
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * A phone app prints a new debit card, cycles finishes, engraves a name and adds it to the wallet
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CardCreate as deRemocn } from "./card-create.remocn.js";

export const CardCreateDef: DefRemocn = { name: "card-create", tipo: "componente", componente: deRemocn, fps: 30, frames: 370, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CardCreateProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Holder; por defecto "Maya Chen" */
  holder?: string;
  /** Last4; por defecto "4821" */
  last4?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): holder, last4, colors, finishes, accent, speed, theme, lines, ground, groundParams. */
export default function CardCreate(props: IslaProps & { props?: CardCreateProps }) {
  return <IslaGsh def={CardCreateDef} {...props} />;
}
