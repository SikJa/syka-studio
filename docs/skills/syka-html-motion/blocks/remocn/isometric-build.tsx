/*
 * Isometric Build: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/isometric-build
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * An isometric tile grid springs up row by row into a stepped block sculpture with one accent tower, then holds
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { IsometricBuild as deRemocn } from "./isometric-build.remocn.js";

export const IsometricBuildDef: DefRemocn = { name: "isometric-build", tipo: "componente", componente: deRemocn, fps: 30, frames: 90, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type IsometricBuildProps = {
  /** Tiles per side; por defecto 5; de 2 a 9 */
  grid?: number;
  /** Max height; por defecto 2.2; de 0.5 a 4 */
  maxHeight?: number;
  /** Stagger; por defecto 2; de 0 a 6 */
  stagger?: number;
  /** Gap; por defecto 0.04; de 0 a 0.3 */
  gap?: number;
  /** Floor lines; por defecto true */
  floors?: boolean;
  /** Seed; por defecto 4; de 1 a 50 */
  seed?: number;
  /** Background; por defecto "#111111" */
  background?: string;
  /** Blocks; por defecto "#FFFFFF" */
  color?: string;
  /** Accent tower; por defecto "#E5322D" */
  accent?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): grid, maxHeight, stagger, seed, speed, background, color, accent, floors, gap. */
export default function IsometricBuild(props: IslaProps & { props?: IsometricBuildProps }) {
  return <IslaReact def={IsometricBuildDef} {...props} />;
}
