/*
 * Contribution Heatmap: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/contribution-heatmap
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A pixel heatmap fills in under a counter rolling up to 12,480 renders
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ContributionHeatmap as deRemocn } from "./contribution-heatmap.remocn.js";

export const ContributionHeatmapDef: DefRemocn = { name: "contribution-heatmap", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ContributionHeatmapProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "renders this year" */
  label?: string;
  /** Value; por defecto 12480; de 0 a 37440 */
  value?: number;
  /** Weeks; por defecto 52; de 0 a 156 */
  weeks?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, weeks, accent, theme, speed. */
export default function ContributionHeatmap(props: IslaProps & { props?: ContributionHeatmapProps }) {
  return <IslaReact def={ContributionHeatmapDef} {...props} />;
}
