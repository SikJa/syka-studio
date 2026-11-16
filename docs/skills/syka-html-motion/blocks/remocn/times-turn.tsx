/*
 * Times Turn: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/times-turn
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (FamiljenGrotesk -> Inter) y el cuadro lo da el playhead.
 * A quiet unit beside a large figure is replaced by a turning multiplication sign, then the figure swells.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TimesTurn as deRemocn } from "./times-turn.remocn.js";

export const TimesTurnDef: DefRemocn = { name: "times-turn", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TimesTurnProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Value; por defecto "3" */
  value?: string;
  /** Before; por defecto "%" */
  before?: string;
  /** Label; por defecto "more launch cuts from the same storyboard" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, before, label, accent, background, speed, theme. */
export default function TimesTurn(props: IslaProps & { props?: TimesTurnProps }) {
  return <IslaReact def={TimesTurnDef} {...props} />;
}
