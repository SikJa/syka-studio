/*
 * Chevron Run: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/chevron-run
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Bricolage Grotesque, Instrument Serif) y el cuadro lo da el playhead.
 * A wall of chevrons locks into one giant gradient chevron, then a figure and serif caption drop in.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ChevronRun as deRemocn } from "./chevron-run.remocn.js";

export const ChevronRunDef: DefRemocn = { name: "chevron-run", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Bricolage Grotesque","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ChevronRunProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "+312%" */
  value?: string;
  /** Caption; por defecto "growth since launch" */
  caption?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, caption, accent, speed, theme. */
export default function ChevronRun(props: IslaProps & { props?: ChevronRunProps }) {
  return <IslaReact def={ChevronRunDef} {...props} />;
}
