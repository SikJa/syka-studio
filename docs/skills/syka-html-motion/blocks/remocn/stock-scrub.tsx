/*
 * Stock Scrub: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stock-scrub
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A phone stock page scrubs its price chart then opens a buy sheet
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { StockScrub as deRemocn } from "./stock-scrub.remocn.js";

export const StockScrubDef: DefRemocn = { name: "stock-scrub", tipo: "componente", componente: deRemocn, fps: 30, frames: 270, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StockScrubProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Ticker; por defecto "RMCN" */
  ticker?: string;
  /** Name; por defecto "remocn Inc." */
  name?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): ticker, name, series, yearSeries, accent, speed, theme, lines, ground, groundParams. */
export default function StockScrub(props: IslaProps & { props?: StockScrubProps }) {
  return <IslaGsh def={StockScrubDef} {...props} />;
}
