/*
 * Live Ticker: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/live-ticker
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A big comma-separated counter rolls its digits up like a live ticker with a feed above
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LiveTicker as deRemocn } from "./live-ticker.remocn.js";

export const LiveTickerDef: DefRemocn = { name: "live-ticker", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LiveTickerProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Unit; por defecto "renders" */
  unit?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Kicker; por defecto "Live" */
  kicker?: string;
  /** Value; por defecto 12480312; de 0 a 37440936 */
  value?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, unit, name, logo, kicker, feed, accent, speed, theme. */
export default function LiveTicker(props: IslaProps & { props?: LiveTickerProps }) {
  return <IslaReact def={LiveTickerDef} {...props} />;
}
