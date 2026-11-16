/*
 * Balance Beam: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/balance-beam
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif) y el cuadro lo da el playhead.
 * A seesaw tips as one Remocn block outweighs a pile of hours, tools and revisions
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { BalanceBeam as deRemocn } from "./balance-beam.remocn.js";

export const BalanceBeamDef: DefRemocn = { name: "balance-beam", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BalanceBeamProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Accent label; por defecto "remocn" */
  accentLabel?: string;
  /** Title; por defecto "One block." */
  title?: string;
  /** Subtitle; por defecto "Outweighs the whole stack." */
  subtitle?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): items, accentLabel, title, subtitle, accent, theme, speed. */
export default function BalanceBeam(props: IslaProps & { props?: BalanceBeamProps }) {
  return <IslaReact def={BalanceBeamDef} {...props} />;
}
