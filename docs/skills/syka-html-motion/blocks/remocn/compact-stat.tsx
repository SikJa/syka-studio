/*
 * Compact Stat: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/compact-stat
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * A long number retracts into a compact figure with a gradient K, M or B suffix, then grows.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CompactStat as deRemocn } from "./compact-stat.remocn.js";

export const CompactStatDef: DefRemocn = { name: "compact-stat", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CompactStatProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Label; por defecto "frames rendered with remocn" */
  label?: string;
  /** Value; por defecto 1200000; de 0 a 3600000 */
  value?: number;
  /** Decimals; por defecto 1; de 0 a 10 */
  decimals?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, decimals, suffix, prefix, label, accent, background, speed, theme. */
export default function CompactStat(props: IslaProps & { props?: CompactStatProps }) {
  return <IslaReact def={CompactStatDef} {...props} />;
}
