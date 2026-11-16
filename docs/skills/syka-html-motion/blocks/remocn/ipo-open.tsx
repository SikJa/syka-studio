/*
 * IPO Open: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/ipo-open
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * A huge ticker symbol opens on a bell as the first trade price races up with a percent-change chip.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { IpoOpen as deRemocn } from "./ipo-open.remocn.js";

export const IpoOpenDef: DefRemocn = { name: "ipo-open", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope","Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type IpoOpenProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Symbol; por defecto "RMCN" */
  symbol?: string;
  /** Label; por defecto "Listed today" */
  label?: string;
  /** Open time; por defecto "09:30" */
  openTime?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Ipo price; por defecto 18; de 0 a 54 */
  ipoPrice?: number;
  /** Open price; por defecto 42.6; de 0 a 127.8 */
  openPrice?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): symbol, label, ipoPrice, openPrice, openTime, name, logo, accent, speed, theme. */
export default function IpoOpen(props: IslaProps & { props?: IpoOpenProps }) {
  return <IslaReact def={IpoOpenDef} {...props} />;
}
