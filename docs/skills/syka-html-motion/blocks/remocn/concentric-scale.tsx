/*
 * Concentric Scale: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/concentric-scale
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Sora) y el cuadro lo da el playhead.
 * Concentric dotted discs scale up step by step until the last glowing disc lands a large figure and label.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ConcentricScale as deRemocn } from "./concentric-scale.remocn.js";

export const ConcentricScaleDef: DefRemocn = { name: "concentric-scale", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["Sora"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ConcentricScaleProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): steps, accent, theme, speed. */
export default function ConcentricScale(props: IslaProps & { props?: ConcentricScaleProps }) {
  return <IslaReact def={ConcentricScaleDef} {...props} />;
}
