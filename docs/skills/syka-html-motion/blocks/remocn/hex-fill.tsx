/*
 * Hex Fill: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/hex-fill
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * A honeycomb of hexagons fills with gradient cells around a ring up to a percentage reading.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { HexFill as deRemocn } from "./hex-fill.remocn.js";

export const HexFillDef: DefRemocn = { name: "hex-fill", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Bricolage Grotesque"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type HexFillProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "of renders served from cache" */
  label?: string;
  /** Value; por defecto 86; de 0 a 258 */
  value?: number;
  /** Rings; por defecto 7; de 0 a 21 */
  rings?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, rings, accent, theme, speed. */
export default function HexFill(props: IslaProps & { props?: HexFillProps }) {
  return <IslaReact def={HexFillDef} {...props} />;
}
