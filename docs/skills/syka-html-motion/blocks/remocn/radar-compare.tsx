/*
 * Radar Compare: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/radar-compare
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A radar polygon for Remocn grows over a competitor outline next to the name and tagline
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RadarCompare as deRemocn } from "./radar-compare.remocn.js";

export const RadarCompareDef: DefRemocn = { name: "radar-compare", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RadarCompareProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand label; por defecto "remocn" */
  brandLabel?: string;
  /** Competitor label; por defecto "Kitebase" */
  competitorLabel?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): axes, competitor, brand, brandLabel, competitorLabel, caption, accent, theme, speed. */
export default function RadarCompare(props: IslaProps & { props?: RadarCompareProps }) {
  return <IslaReact def={RadarCompareDef} {...props} />;
}
