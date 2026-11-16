/*
 * Level Up: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/level-up
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (ChakraPetch -> Inter, Manrope) y el cuadro lo da el playhead.
 * A segmented XP bar fills from flying chips, bursts into a LEVEL UP call, rolls the level digit, then shows a stat.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LevelUp as deRemocn } from "./level-up.remocn.js";

export const LevelUpDef: DefRemocn = { name: "level-up", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Inter","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LevelUpProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "LEVEL UP" */
  title?: string;
  /** Level; por defecto 41; de 0 a 123 */
  level?: number;
  /** Start xp; por defecto 2800; de 0 a 8400 */
  startXp?: number;
  /** Max xp; por defecto 4000; de 0 a 12000 */
  maxXp?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): level, startXp, maxXp, chips, title, stat, accent, theme, speed. */
export default function LevelUp(props: IslaProps & { props?: LevelUpProps }) {
  return <IslaReact def={LevelUpDef} {...props} />;
}
