/*
 * Money Send: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/money-send
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * A phone payment screen confirms Sent to Maya with a receipt
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { MoneySend as deRemocn } from "./money-send.remocn.js";

export const MoneySendDef: DefRemocn = { name: "money-send", tipo: "componente", componente: deRemocn, fps: 30, frames: 260, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MoneySendProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Recipient; por defecto "Maya Chen" */
  recipient?: string;
  /** Currency; por defecto "USD" */
  currency?: string;
  /** Note; por defecto "Dinner 🍜" */
  note?: string;
  /** Amount; por defecto 120; de 0 a 360 */
  amount?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): recipient, amount, currency, note, lines, accent, speed, theme, ground, groundParams. */
export default function MoneySend(props: IslaProps & { props?: MoneySendProps }) {
  return <IslaGsh def={MoneySendDef} {...props} />;
}
