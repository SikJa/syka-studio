/*
 * Dot Field Morph: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/dot-field-morph
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope) y el cuadro lo da el playhead.
 * A drifting field of dots swirls into icon shapes, then gathers into the logo
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DotFieldMorph as deRemocn } from "./dot-field-morph.remocn.js";

export const DotFieldMorphDef: DefRemocn = { name: "dot-field-morph", tipo: "componente", componente: deRemocn, fps: 30, frames: 250, width: 1280, height: 720, fuentes: ["Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DotFieldMorphProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Count; por defecto 2000; de 0 a 6000 */
  count?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): shapes, labels, count, accent, speed, theme. */
export default function DotFieldMorph(props: IslaProps & { props?: DotFieldMorphProps }) {
  return <IslaReact def={DotFieldMorphDef} {...props} />;
}
