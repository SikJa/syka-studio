/*
 * Domino Run: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/domino-run
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque) y el cuadro lo da el playhead.
 * Dominoes tip over in a chain, each bigger than the last, until the largest sets off a big stat.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DominoRun as deRemocn } from "./domino-run.remocn.js";

export const DominoRunDef: DefRemocn = { name: "domino-run", tipo: "componente", componente: deRemocn, fps: 30, frames: 165, width: 1280, height: 720, fuentes: ["Bricolage Grotesque"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DominoRunProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "10×" */
  value?: string;
  /** Caption; por defecto "Every push tips a bigger one." */
  caption?: string;
  /** Count; por defecto 13; de 0 a 39 */
  count?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): count, value, caption, accent, theme, speed. */
export default function DominoRun(props: IslaProps & { props?: DominoRunProps }) {
  return <IslaReact def={DominoRunDef} {...props} />;
}
