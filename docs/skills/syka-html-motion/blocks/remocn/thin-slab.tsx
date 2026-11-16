/*
 * Thin Slab: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/thin-slab
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, InterTight -> Inter) y el cuadro lo da el playhead.
 * A big '1 day' contrasted with a thin progress slab labeled 14x faster than by hand
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ThinSlab as deRemocn } from "./thin-slab.remocn.js";

export const ThinSlabDef: DefRemocn = { name: "thin-slab", tipo: "componente", componente: deRemocn, fps: 30, frames: 135, width: 1280, height: 720, fuentes: ["Geist Mono","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ThinSlabProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Time to your first launch video" */
  title?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, before, after, callout, accent, background, speed, theme. */
export default function ThinSlab(props: IslaProps & { props?: ThinSlabProps }) {
  return <IslaReact def={ThinSlabDef} {...props} />;
}
