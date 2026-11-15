/*
 * Truchet Flip: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/truchet-flip
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Quarter-circle tiles snap a quarter turn as a wave crosses the grid, reconnecting the lines until they settle into rings, a calm field, or a circle
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TruchetFlip as deRemocn } from "./truchet-flip.remocn.js";

export const TruchetFlipDef: DefRemocn = { name: "truchet-flip", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TruchetFlipProps = {
  /** Tiles across; por defecto 10; de 4 a 24 */
  tiles?: number;
  /** Stroke weight; por defecto 0.2; de 0.04 a 0.34 */
  weight?: number;
  /** Passes; por defecto 2; de 0 a 4 */
  passes?: number;
  /** Wave; por defecto "radial" */
  waveMode?: "radial" | "diagonal" | "random";
  /** Resolve to; por defecto "rings" */
  resolve?: "rings" | "field" | "silhouette";
  /** Variant; por defecto "stroke" */
  variant?: "stroke" | "filled";
  /** Line color; por defecto "#ffffff" */
  color?: string;
  /** Alternate tiles; por defecto "#ffffff" */
  secondaryColor?: string;
  /** Seed; por defecto 1; de 1 a undefined */
  seed?: number;
  /** Loop; por defecto false */
  loop?: boolean;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): tiles, weight, passes, waveMode, resolve, variant, color, secondaryColor, seed, speed, loop, className. */
export default function TruchetFlip(props: IslaProps & { props?: TruchetFlipProps }) {
  return <IslaReact def={TruchetFlipDef} {...props} />;
}
