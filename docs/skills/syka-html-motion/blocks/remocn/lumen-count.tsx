/*
 * Lumen Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/lumen-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A glowing number counts up with a soft floor reflection and a caption beneath it.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LumenCount as deRemocn } from "./lumen-count.remocn.js";

export const LumenCountDef: DefRemocn = { name: "lumen-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LumenCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "components, ready to light up your launch video" */
  label?: string;
  /** Eyebrow; por defecto "" */
  eyebrow?: string;
  /** Value; por defecto 200; de 0 a 600 */
  value?: number;
  /** From; por defecto 1; de 0 a 10 */
  from?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, suffix, label, eyebrow, accent, speed, theme. */
export default function LumenCount(props: IslaProps & { props?: LumenCountProps }) {
  return <IslaReact def={LumenCountDef} {...props} />;
}
