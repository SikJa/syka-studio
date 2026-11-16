/*
 * Bass Drop: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/bass-drop
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Serif) y el cuadro lo da el playhead.
 * A trailer build breathes in with a tracked line, goes silent, then drops into the big gradient logo.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BassDrop as deRemocn } from "./bass-drop.remocn.js";

export const BassDropDef: DefRemocn = { name: "bass-drop", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BassDropProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Build; por defecto "THIS FALL" */
  build?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): build, title, line, accent, speed, theme. */
export default function BassDrop(props: IslaProps & { props?: BassDropProps }) {
  return <IslaReact def={BassDropDef} {...props} />;
}
