/*
 * Transit Lines: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/transit-lines
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Manrope) y el cuadro lo da el playhead.
 * Metro-map lines converge on a hub station that resolves into the logo as the next stop.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TransitLines as deRemocn } from "./transit-lines.remocn.js";

export const TransitLinesDef: DefRemocn = { name: "transit-lines", tipo: "componente", componente: deRemocn, fps: 30, frames: 135, width: 1280, height: 720, fuentes: ["Instrument Sans","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TransitLinesProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "remocn" */
  title?: string;
  /** Kicker; por defecto "Next stop" */
  kicker?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, kicker, lines, accent, theme, speed. */
export default function TransitLines(props: IslaProps & { props?: TransitLinesProps }) {
  return <IslaReact def={TransitLinesDef} {...props} />;
}
