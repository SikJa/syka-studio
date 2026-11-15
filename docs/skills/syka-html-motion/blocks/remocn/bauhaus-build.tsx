/*
 * Bauhaus Build: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/bauhaus-build
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Flat shapes tumble corner over corner into a Bauhaus frieze, then rebuild around an open band that hands off to a title
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BauhausBuild as deRemocn } from "./bauhaus-build.remocn.js";

export const BauhausBuildDef: DefRemocn = { name: "bauhaus-build", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BauhausBuildProps = {
  /** Scale; por defecto 1; de 0.5 a 1.25 */
  scale?: number;
  /** Seed; por defecto 1; de 1 a 24 */
  seed?: number;
  /** Ink; por defecto "#1c1a17" */
  inkColor?: string;
  /** Accent; por defecto "#e4572e" */
  accentColor?: string;
  /** Secondary; por defecto "#cbbc9f" */
  secondaryColor?: string;
  /** Tertiary; por defecto "#7e776b" */
  tertiaryColor?: string;
  /** Loop animation; por defecto false */
  loop?: boolean;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): scale, seed, inkColor, accentColor, secondaryColor, tertiaryColor, speed, loop, className. */
export default function BauhausBuild(props: IslaProps & { props?: BauhausBuildProps }) {
  return <IslaReact def={BauhausBuildDef} {...props} />;
}
