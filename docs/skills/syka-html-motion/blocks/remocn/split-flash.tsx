/*
 * Split Flash: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/split-flash
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A lap-time clock freezes on its final value, flashing a purple bar and a minus delta
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SplitFlash as deRemocn } from "./split-flash.remocn.js";

export const SplitFlashDef: DefRemocn = { name: "split-flash", tipo: "componente", componente: deRemocn, fps: 30, frames: 96, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SplitFlashProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Time; por defecto "1:12.408" */
  time?: string;
  /** Delta; por defecto "−0.412" */
  delta?: string;
  /** Label; por defecto "Lap time" */
  label?: string;
  /** Flash label; por defecto "Fastest lap" */
  flashLabel?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): time, delta, label, flashLabel, accent, theme, speed. */
export default function SplitFlash(props: IslaProps & { props?: SplitFlashProps }) {
  return <IslaReact def={SplitFlashDef} {...props} />;
}
