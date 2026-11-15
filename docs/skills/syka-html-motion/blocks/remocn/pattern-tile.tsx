/*
 * Pattern Tile: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pattern-tile
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (SchibstedGrotesk -> Geologica) y el cuadro lo da el playhead.
 * A single quarter-disc tile is rotated, mirrored and translated into a wall of 72 tiles
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PatternTile as deRemocn } from "./pattern-tile.remocn.js";

export const PatternTileDef: DefRemocn = { name: "pattern-tile", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Geologica"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PatternTileProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Unit; por defecto "tiles" */
  unit?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): steps, unit, accent, theme, speed. */
export default function PatternTile(props: IslaProps & { props?: PatternTileProps }) {
  return <IslaReact def={PatternTileDef} {...props} />;
}
