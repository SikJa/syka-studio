/*
 * Flip Sting: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/flip-sting
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope) y el cuadro lo da el playhead.
 * The camera pulls out of a flip-book of frames inside the logo letters until the logo fills with gradient.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FlipSting as deRemocn } from "./flip-sting.remocn.js";

export const FlipStingDef: DefRemocn = { name: "flip-sting", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FlipStingProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Line; por defecto "LAUNCH FILMS" */
  line?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): line, accent, speed, theme. */
export default function FlipSting(props: IslaProps & { props?: FlipStingProps }) {
  return <IslaReact def={FlipStingDef} {...props} />;
}
