/*
 * Abacus Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/abacus-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Abacus beads slide along their rods to count up to 48,216
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { AbacusCount as deRemocn } from "./abacus-count.remocn.js";

export const AbacusCountDef: DefRemocn = { name: "abacus-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AbacusCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "renders this week" */
  label?: string;
  /** Value; por defecto 48216; de 0 a 144648 */
  value?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, accent, theme, speed. */
export default function AbacusCount(props: IslaProps & { props?: AbacusCountProps }) {
  return <IslaReact def={AbacusCountDef} {...props} />;
}
