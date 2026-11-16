/*
 * Hatch Shade: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/hatch-shade
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Fraunces -> Instrument Serif) y el cuadro lo da el playhead.
 * A serif number is shaded in with pen-drawn hatch lines in three passes, then outlined and captioned.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { HatchShade as deRemocn } from "./hatch-shade.remocn.js";

export const HatchShadeDef: DefRemocn = { name: "hatch-shade", tipo: "componente", componente: deRemocn, fps: 30, frames: 155, width: 1280, height: 720, fuentes: ["Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type HatchShadeProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "24" */
  value?: string;
  /** Caption; por defecto "new components, drawn for launch week" */
  caption?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, caption, accent, speed, theme. */
export default function HatchShade(props: IslaProps & { props?: HatchShadeProps }) {
  return <IslaReact def={HatchShadeDef} {...props} />;
}
