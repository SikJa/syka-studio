/*
 * Snap Click: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/snap-click
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono) y el cuadro lo da el playhead.
 * The two halves of the logo slam together at a seam with a click, then a label types beneath.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SnapClick as deRemocn } from "./snap-click.remocn.js";

export const SnapClickDef: DefRemocn = { name: "snap-click", tipo: "componente", componente: deRemocn, fps: 30, frames: 105, width: 1280, height: 720, fuentes: ["Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SnapClickProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Text; por defecto "emocn" */
  text?: string;
  /** Label; por defecto "Animations for Remotion" */
  label?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): text, seam, label, accent, theme, speed. */
export default function SnapClick(props: IslaProps & { props?: SnapClickProps }) {
  return <IslaReact def={SnapClickDef} {...props} />;
}
