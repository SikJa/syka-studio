/*
 * Price Page: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/price-page
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (AlbertSans -> Inter) y el cuadro lo da el playhead.
 * A list of fine-print pricing lines drops away one by one until a huge price and a note remain.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PricePage as deRemocn } from "./price-page.remocn.js";

export const PricePageDef: DefRemocn = { name: "price-page", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PricePageProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Label; por defecto "Pricing" */
  label?: string;
  /** Price; por defecto "Free." */
  price?: string;
  /** Note; por defecto "That’s the whole pricing page." */
  note?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): label, lines, price, note, accent, background, speed, theme. */
export default function PricePage(props: IslaProps & { props?: PricePageProps }) {
  return <IslaReact def={PricePageDef} {...props} />;
}
