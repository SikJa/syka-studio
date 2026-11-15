/*
 * Leaderboard Climb: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/leaderboard-climb
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Onest) y el cuadro lo da el playhead.
 * A launch leaderboard where the highlighted row climbs the table to a top rank
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { LeaderboardClimb as deRemocn } from "./leaderboard-climb.remocn.js";

export const LeaderboardClimbDef: DefRemocn = { name: "leaderboard-climb", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist Mono","Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LeaderboardClimbProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Top launches" */
  title?: string;
  /** Subtitle; por defecto "Today · Launch league" */
  subtitle?: string;
  /** To rank; por defecto 3; de 0 a 10 */
  toRank?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, title, subtitle, entries, self, toRank, ground, groundParams. */
export default function LeaderboardClimb(props: IslaProps & { props?: LeaderboardClimbProps }) {
  return <IslaGsh def={LeaderboardClimbDef} {...props} />;
}
