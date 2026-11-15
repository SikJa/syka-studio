/*
 * Wireframe to Final: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/wireframe-to-final
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono, Manrope) y el cuadro lo da el playhead.
 * A gray blueprint wireframe of a dashboard is drawn with measurement lines, then a sweep fills in the finished UI.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { WireframeToFinal as deRemocn } from "./wireframe-to-final.remocn.js";

export const WireframeToFinalDef: DefRemocn = { name: "wireframe-to-final", tipo: "componente", componente: deRemocn, fps: 30, frames: 225, width: 1280, height: 720, fuentes: ["JetBrains Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type WireframeToFinalProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): src, theme, accent, speed, captions, measurements. */
export default function WireframeToFinal(props: IslaProps & { props?: WireframeToFinalProps }) {
  return <IslaReact def={WireframeToFinalDef} {...props} />;
}
