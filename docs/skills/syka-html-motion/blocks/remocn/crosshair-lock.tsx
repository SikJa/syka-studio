/*
 * Crosshair Lock: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/crosshair-lock
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (JetBrainsMono -> Geist Mono, Space Grotesk) y el cuadro lo da el playhead.
 * A crosshair locks onto the peak of a dot plot and calls out 2.4k per minute
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CrosshairLock as deRemocn } from "./crosshair-lock.remocn.js";

export const CrosshairLockDef: DefRemocn = { name: "crosshair-lock", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist Mono","Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CrosshairLockProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "Peak" */
  label?: string;
  /** Value; por defecto "2.4k/min" */
  value?: string;
  /** X; por defecto 0.7; de 0 a 2.1 */
  x?: number;
  /** Y; por defecto 0.94; de 0 a 2.82 */
  y?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): x, y, label, value, accent, theme, speed. */
export default function CrosshairLock(props: IslaProps & { props?: CrosshairLockProps }) {
  return <IslaReact def={CrosshairLockDef} {...props} />;
}
