/*
 * Plus Open: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/plus-open
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Sora) y el cuadro lo da el playhead.
 * A figure with a plus sign rises in, then the plus opens like a door onto the next statement.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { PlusOpen as deRemocn } from "./plus-open.remocn.js";

export const PlusOpenDef: DefRemocn = { name: "plus-open", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Sora"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PlusOpenProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "150" */
  value?: string;
  /** Label; por defecto "updates in this release" */
  label?: string;
  /** Next; por defecto "Here’s everything new." */
  next?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, next, accent, background, speed, theme. */
export default function PlusOpen(props: IslaProps & { props?: PlusOpenProps }) {
  return <IslaReact def={PlusOpenDef} {...props} />;
}
