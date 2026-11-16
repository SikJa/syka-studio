/*
 * Beeswarm: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/beeswarm
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (DMSans -> Figtree) y el cuadro lo da el playhead.
 * Two dot swarms, before and after, settle on an axis showing 3.4 versus 10.6
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Beeswarm as deRemocn } from "./beeswarm.remocn.js";

export const BeeswarmDef: DefRemocn = { name: "beeswarm", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Figtree"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BeeswarmProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Axis label; por defecto "launch videos shipped per quarter" */
  axisLabel?: string;
  /** Total label; por defecto "200 teams" */
  totalLabel?: string;
  /** Count; por defecto 200; de 0 a 600 */
  count?: number;
  /** Tick step; por defecto 2; de 0 a 10 */
  tickStep?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): before, after, count, domain, tickStep, axisLabel, totalLabel, accent, speed, theme. */
export default function Beeswarm(props: IslaProps & { props?: BeeswarmProps }) {
  return <IslaReact def={BeeswarmDef} {...props} />;
}
