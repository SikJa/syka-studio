/*
 * Moire Reveal: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/moire-reveal
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A large figure resolves out of a rotating moire line pattern and locks sharp, with a small pill caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { MoireReveal as deRemocn } from "./moire-reveal.remocn.js";

export const MoireRevealDef: DefRemocn = { name: "moire-reveal", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MoireRevealProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "10×" */
  value?: string;
  /** Caption; por defecto "faster first frame on remocn render" */
  caption?: string;
  /** Shape; por defecto "text" */
  shape?: "text" | "mark";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, shape, caption, accent, theme, speed. */
export default function MoireReveal(props: IslaProps & { props?: MoireRevealProps }) {
  return <IslaReact def={MoireRevealDef} {...props} />;
}
