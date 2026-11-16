/*
 * Cut Stat: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/cut-stat
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono, Instrument Sans) y el cuadro lo da el playhead.
 * A blue bar graph wipes upward beside a big minus 44% caption, 'less time to a finished cut'
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CutStat as deRemocn } from "./cut-stat.remocn.js";

export const CutStatDef: DefRemocn = { name: "cut-stat", tipo: "componente", componente: deRemocn, fps: 30, frames: 115, width: 1280, height: 720, fuentes: ["JetBrains Mono","Instrument Sans"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CutStatProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Prefix; por defecto "−" */
  prefix?: string;
  /** Suffix; por defecto "%" */
  suffix?: string;
  /** Label; por defecto "less time to a finished cut" */
  label?: string;
  /** Caption; por defecto "vs. keyframing every scene by hand" */
  caption?: string;
  /** From label; por defecto "Before" */
  fromLabel?: string;
  /** To label; por defecto "With remocn" */
  toLabel?: string;
  /** Value; por defecto 44; de 0 a 132 */
  value?: number;
  /** Decimals; por defecto 0; de 0 a 10 */
  decimals?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, decimals, prefix, suffix, label, caption, fromLabel, toLabel, accent, background, speed, theme. */
export default function CutStat(props: IslaProps & { props?: CutStatProps }) {
  return <IslaReact def={CutStatDef} {...props} />;
}
