/*
 * Life Grid: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/life-grid
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Conway's Game of Life runs on a seeded grid, newborn cells flashing in the accent and dying cells shrinking away
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LifeGrid as deRemocn } from "./life-grid.remocn.js";

export const LifeGridDef: DefRemocn = { name: "life-grid", tipo: "componente", componente: deRemocn, fps: 30, frames: 300, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LifeGridProps = {
  /** Columns; por defecto 48; de 12 a 96 */
  cols?: number;
  /** Density; por defecto 0.24; de 0.05 a 0.6 */
  density?: number;
  /** Frames per generation; por defecto 5; de 1 a 15 */
  framesPerGeneration?: number;
  /** Gap; por defecto 0.16; de 0 a 0.4 */
  gap?: number;
  /** Lattice; por defecto true */
  showGrid?: boolean;
  /** Seed; por defecto 7; de 1 a 50 */
  seed?: number;
  /** Background; por defecto "#111111" */
  background?: string;
  /** Cells; por defecto "#FFFFFF" */
  color?: string;
  /** Newborns; por defecto "#E5322D" */
  accent?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): cols, density, framesPerGeneration, gap, showGrid, seed, speed, background, color, accent. */
export default function LifeGrid(props: IslaProps & { props?: LifeGridProps }) {
  return <IslaReact def={LifeGridDef} {...props} />;
}
