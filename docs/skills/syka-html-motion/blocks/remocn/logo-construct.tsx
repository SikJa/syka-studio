/*
 * Logo Construct: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/logo-construct
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono, Manrope) y el cuadro lo da el playhead.
 * A blueprint grid draws the logo's construction lines, then the logo inks in and the wordmark settles.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LogoConstruct as deRemocn } from "./logo-construct.remocn.js";

export const LogoConstructDef: DefRemocn = { name: "logo-construct", tipo: "componente", componente: deRemocn, fps: 30, frames: 240, width: 1280, height: 720, fuentes: ["JetBrains Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LogoConstructProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "emocn" */
  name?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): logo, name, accent, speed, theme. */
export default function LogoConstruct(props: IslaProps & { props?: LogoConstructProps }) {
  return <IslaReact def={LogoConstructDef} {...props} />;
}
