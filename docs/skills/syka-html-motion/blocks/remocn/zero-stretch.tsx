/*
 * Zero Stretch: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/zero-stretch
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Outfit -> Inter) y el cuadro lo da el playhead.
 * The zero in a number stretches into a glossy pill that holds a label word, then a caption lands.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ZeroStretch as deRemocn } from "./zero-stretch.remocn.js";

export const ZeroStretchDef: DefRemocn = { name: "zero-stretch", tipo: "componente", componente: deRemocn, fps: 30, frames: 135, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ZeroStretchProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "200" */
  value?: string;
  /** Label; por defecto "components" */
  label?: string;
  /** Caption; por defecto "Ready to ship. Copy one in, own every frame." */
  caption?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, caption, accent, speed, theme. */
export default function ZeroStretch(props: IslaProps & { props?: ZeroStretchProps }) {
  return <IslaReact def={ZeroStretchDef} {...props} />;
}
