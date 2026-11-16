/*
 * Number Mosaic: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/number-mosaic
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist Mono, Manrope, Space Grotesk) y el cuadro lo da el playhead.
 * A field of ticking digits dims while the cells forming the number light up, then a lockup appears beneath.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { NumberMosaic as deRemocn } from "./number-mosaic.remocn.js";

export const NumberMosaicDef: DefRemocn = { name: "number-mosaic", tipo: "componente", componente: deRemocn, fps: 30, frames: 140, width: 1280, height: 720, fuentes: ["Geist Mono","Manrope","Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type NumberMosaicProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "10,000" */
  value?: string;
  /** Label; por defecto "launch videos rendered" */
  label?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, name, logo, accent, speed, theme. */
export default function NumberMosaic(props: IslaProps & { props?: NumberMosaicProps }) {
  return <IslaReact def={NumberMosaicDef} {...props} />;
}
