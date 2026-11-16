/*
 * Studio Reflection: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/studio-reflection
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono, LexendExa -> Inter) y el cuadro lo da el playhead.
 * A chrome gradient figure catches sweeping light bands over a floor reflection, with an eyebrow and label.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { StudioReflection as deRemocn } from "./studio-reflection.remocn.js";

export const StudioReflectionDef: DefRemocn = { name: "studio-reflection", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StudioReflectionProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "250+" */
  value?: string;
  /** Label; por defecto "launch-ready scenes, one command away" */
  label?: string;
  /** Eyebrow; por defecto "In the library" */
  eyebrow?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, eyebrow, accent, background, speed, theme. */
export default function StudioReflection(props: IslaProps & { props?: StudioReflectionProps }) {
  return <IslaReact def={StudioReflectionDef} {...props} />;
}
