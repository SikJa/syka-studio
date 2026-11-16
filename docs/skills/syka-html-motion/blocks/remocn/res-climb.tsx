/*
 * Res Climb: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/res-climb
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Onest) y el cuadro lo da el playhead.
 * A number resolves from coarse blocks through sharper resolutions into a crisp glowing figure with a caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ResClimb as deRemocn } from "./res-climb.remocn.js";

export const ResClimbDef: DefRemocn = { name: "res-climb", tipo: "componente", componente: deRemocn, fps: 30, frames: 115, width: 1280, height: 720, fuentes: ["Geist Mono","Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ResClimbProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "200+" */
  value?: string;
  /** Label; por defecto "components, ready to drop in" */
  label?: string;
  /** Eyebrow; por defecto "remocn registry" */
  eyebrow?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, eyebrow, steps, accent, background, speed, theme. */
export default function ResClimb(props: IslaProps & { props?: ResClimbProps }) {
  return <IslaReact def={ResClimbDef} {...props} />;
}
