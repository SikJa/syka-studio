/*
 * Packed Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/packed-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Figtree) y el cuadro lo da el playhead.
 * A counter climbs with digits packing tight, then a blue fill sweeps across it under a caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PackedCount as deRemocn } from "./packed-count.remocn.js";

export const PackedCountDef: DefRemocn = { name: "packed-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Figtree"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PackedCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "replays on a single launch clip" */
  label?: string;
  /** Value; por defecto 41900; de 0 a 125700 */
  value?: number;
  /** From; por defecto 120; de 0 a 360 */
  from?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, prefix, suffix, label, accent, background, speed, theme. */
export default function PackedCount(props: IslaProps & { props?: PackedCountProps }) {
  return <IslaReact def={PackedCountDef} {...props} />;
}
