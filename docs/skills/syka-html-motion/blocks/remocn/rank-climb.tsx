/*
 * Rank Climb: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/rank-climb
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque, IBMPlexMono -> JetBrains Mono, Manrope) y el cuadro lo da el playhead.
 * A ranked list reorders as the brand climbs from a low position to number one, with vote counts.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RankClimb as deRemocn } from "./rank-climb.remocn.js";

export const RankClimbDef: DefRemocn = { name: "rank-climb", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["Bricolage Grotesque","JetBrains Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RankClimbProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand; por defecto "remocn" */
  brand?: string;
  /** Eyebrow; por defecto "Product of the day" */
  eyebrow?: string;
  /** Caption; por defecto "on Product Hunt" */
  caption?: string;
  /** From; por defecto 8; de 0 a 24 */
  from?: number;
  /** To; por defecto 1; de 0 a 10 */
  to?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): items, brand, from, to, eyebrow, caption, accent, theme, speed. */
export default function RankClimb(props: IslaProps & { props?: RankClimbProps }) {
  return <IslaReact def={RankClimbDef} {...props} />;
}
