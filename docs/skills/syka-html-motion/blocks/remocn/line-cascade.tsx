/*
 * Line Cascade: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/line-cascade
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Hanken Grotesk, Manrope) y el cuadro lo da el playhead.
 * A large figure is drawn from cascading gradient lines that pile up and snap into place, with a caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LineCascade as deRemocn } from "./line-cascade.remocn.js";

export const LineCascadeDef: DefRemocn = { name: "line-cascade", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Hanken Grotesk","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LineCascadeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "240" */
  value?: string;
  /** Caption; por defecto "launch films rendered with remocn today" */
  caption?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, caption, accent, speed, theme. */
export default function LineCascade(props: IslaProps & { props?: LineCascadeProps }) {
  return <IslaReact def={LineCascadeDef} {...props} />;
}
