/*
 * Module Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/module-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Archivo -> Inter) y el cuadro lo da el playhead.
 * A block-pixel number snaps through stepped values on a gridded ground, then a short caption fades in.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ModuleCount as deRemocn } from "./module-count.remocn.js";

export const ModuleCountDef: DefRemocn = { name: "module-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ModuleCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "Scenes, every one snapped to a single grid" */
  label?: string;
  /** Value; por defecto 48; de 0 a 144 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Steps; por defecto 11; de 0 a 33 */
  steps?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, prefix, suffix, label, steps, accent, background, speed, theme. */
export default function ModuleCount(props: IslaProps & { props?: ModuleCountProps }) {
  return <IslaReact def={ModuleCountDef} {...props} />;
}
