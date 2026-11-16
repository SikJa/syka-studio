/*
 * Benchmark Race: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/benchmark-race
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * Lanes race on a shared clock and Remocn finishes first, shown as 12x faster
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BenchmarkRace as deRemocn } from "./benchmark-race.remocn.js";

export const BenchmarkRaceDef: DefRemocn = { name: "benchmark-race", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BenchmarkRaceProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Unit; por defecto "s" */
  unit?: string;
  /** Statement; por defecto "12× faster" */
  statement?: string;
  /** Title; por defecto "Cold render, 1080p · median of 50 runs" */
  title?: string;
  /** Decimals; por defecto 2; de 0 a 10 */
  decimals?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): lanes, unit, statement, title, decimals, accent, speed, theme. */
export default function BenchmarkRace(props: IslaProps & { props?: BenchmarkRaceProps }) {
  return <IslaReact def={BenchmarkRaceDef} {...props} />;
}
