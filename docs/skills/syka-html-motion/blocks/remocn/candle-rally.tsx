/*
 * Candle Rally: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/candle-rally
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (BarlowCondensed -> Archivo Black, Geist Mono) y el cuadro lo da el playhead.
 * Candlesticks rally past a prior high as 'ALL-TIME HIGH' lands beside a price tag
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CandleRally as deRemocn } from "./candle-rally.remocn.js";

export const CandleRallyDef: DefRemocn = { name: "candle-rally", tipo: "componente", componente: deRemocn, fps: 30, frames: 160, width: 1280, height: 720, fuentes: ["Archivo Black","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CandleRallyProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Symbol; por defecto "RMCN" */
  symbol?: string;
  /** Headline; por defecto "All-time" */
  headline?: string;
  /** Headline2; por defecto "high" */
  headline2?: string;
  /** Price; por defecto 128.4; de 0 a 385.2 */
  price?: number;
  /** Prev high; por defecto 112; de 0 a 336 */
  prevHigh?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): symbol, price, prevHigh, headline, headline2, accent, speed, theme. */
export default function CandleRally(props: IslaProps & { props?: CandleRallyProps }) {
  return <IslaReact def={CandleRallyDef} {...props} />;
}
