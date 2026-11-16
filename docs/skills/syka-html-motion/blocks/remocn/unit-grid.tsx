/*
 * Unit Grid: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/unit-grid
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A grid of dots lights up a share of them beside a stat line and caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { UnitGrid as deRemocn } from "./unit-grid.remocn.js";

export const UnitGridDef: DefRemocn = { name: "unit-grid", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type UnitGridProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Caption; por defecto "1 in 3 teams ship weekly" */
  caption?: string;
  /** Total; por defecto 100; de 0 a 300 */
  total?: number;
  /** Highlighted; por defecto 33; de 0 a 99 */
  highlighted?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): total, highlighted, caption, accent, theme, speed. */
export default function UnitGrid(props: IslaProps & { props?: UnitGridProps }) {
  return <IslaReact def={UnitGridDef} {...props} />;
}
