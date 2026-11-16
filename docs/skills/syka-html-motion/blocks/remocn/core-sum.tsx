/*
 * Core Sum: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/core-sum
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Saira -> Inter) y el cuadro lo da el playhead.
 * A monospace figure sums up to 2,097,152 beside a divider and a small caption
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CoreSum as deRemocn } from "./core-sum.remocn.js";

export const CoreSumDef: DefRemocn = { name: "core-sum", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CoreSumProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "frames per night, every core busy" */
  label?: string;
  /** Part label; por defecto "core" */
  partLabel?: string;
  /** Value; por defecto 2097152; de 0 a 6291456 */
  value?: number;
  /** Parts; por defecto 8; de 0 a 24 */
  parts?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, parts, prefix, suffix, label, partLabel, accent, background, speed, theme. */
export default function CoreSum(props: IslaProps & { props?: CoreSumProps }) {
  return <IslaReact def={CoreSumDef} {...props} />;
}
