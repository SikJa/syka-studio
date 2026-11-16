/*
 * Price Slate: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/price-slate
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Hanken Grotesk, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * An old price is struck through and set aside while the new price spins in on digit reels.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PriceSlate as deRemocn } from "./price-slate.remocn.js";

export const PriceSlateDef: DefRemocn = { name: "price-slate", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Hanken Grotesk","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PriceSlateProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Price; por defecto "$0" */
  price?: string;
  /** Was; por defecto "$29" */
  was?: string;
  /** Lead; por defecto "From" */
  lead?: string;
  /** Note; por defecto "per seat · billed yearly" */
  note?: string;
  /** Availability; por defecto "Available today" */
  availability?: string;
  /** Product; por defecto "Pro" */
  product?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): price, was, lead, note, availability, product, name, logo, accent, speed, theme. */
export default function PriceSlate(props: IslaProps & { props?: PriceSlateProps }) {
  return <IslaReact def={PriceSlateDef} {...props} />;
}
