/*
 * First Light: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/first-light
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Manrope, Space Grotesk, SpaceMono -> Geist Mono) y el cuadro lo da el playhead.
 * A band of light climbs along a baseline and lights the wordmark as it passes, with a tagline below.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FirstLight as deRemocn } from "./first-light.remocn.js";

export const FirstLightDef: DefRemocn = { name: "first-light", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Manrope","Space Grotesk","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FirstLightProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Name; por defecto "remocn" */
  name?: string;
  /** Tagline; por defecto "Every frame catches the light." */
  tagline?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): name, tagline, accent, background, speed, theme. */
export default function FirstLight(props: IslaProps & { props?: FirstLightProps }) {
  return <IslaReact def={FirstLightDef} {...props} />;
}
