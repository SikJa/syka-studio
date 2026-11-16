/*
 * Ticker Tape: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ticker-tape
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (JetBrainsMono -> Geist Mono, Manrope, Oswald -> Archivo Black) y el cuadro lo da el playhead.
 * Bands of stock quotes scroll, brake to a stop on a hero symbol, which scales into a price poster.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TickerTape as deRemocn } from "./ticker-tape.remocn.js";

export const TickerTapeDef: DefRemocn = { name: "ticker-tape", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope","Archivo Black"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TickerTapeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Symbol; por defecto "RMCN" */
  symbol?: string;
  /** Price; por defecto "128.40" */
  price?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Change; por defecto 12.4; de 0 a 37.2 */
  change?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): symbol, price, change, symbols, name, logo, accent, speed, theme. */
export default function TickerTape(props: IslaProps & { props?: TickerTapeProps }) {
  return <IslaReact def={TickerTapeDef} {...props} />;
}
