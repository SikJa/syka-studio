/*
 * Shape Pack: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/shape-pack
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque, Manrope) y el cuadro lo da el playhead.
 * Colored tiles drop in and pack into a poster grid, then one block locks in a stat with a label.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ShapePack as deRemocn } from "./shape-pack.remocn.js";

export const ShapePackDef: DefRemocn = { name: "shape-pack", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Bricolage Grotesque","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ShapePackProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Suffix; por defecto "×" */
  suffix?: string;
  /** Label; por defecto "faster renders" */
  label?: string;
  /** Value; por defecto 3.2; de 0 a 9.6 */
  value?: number;
  /** Decimals; por defecto 1; de 0 a 10 */
  decimals?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, decimals, suffix, label, logo, accent, theme, speed. */
export default function ShapePack(props: IslaProps & { props?: ShapePackProps }) {
  return <IslaReact def={ShapePackDef} {...props} />;
}
