/*
 * Press Stat: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/press-stat
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono) y el cuadro lo da el playhead.
 * A monospace caption presses out and a large figure counts up beside it to a percentage.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PressStat as deRemocn } from "./press-stat.remocn.js";

export const PressStatDef: DefRemocn = { name: "press-stat", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["JetBrains Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PressStatProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Before; por defecto "Edit time down" */
  before?: string;
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "%" */
  suffix?: string;
  /** Value; por defecto 73; de 0 a 219 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): before, value, from, prefix, suffix, accent, background, speed, theme. */
export default function PressStat(props: IslaProps & { props?: PressStatProps }) {
  return <IslaReact def={PressStatDef} {...props} />;
}
