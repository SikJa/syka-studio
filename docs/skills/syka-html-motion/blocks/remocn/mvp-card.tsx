/*
 * MVP Card: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/mvp-card
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Antonio -> Inter, Manrope) y el cuadro lo da el playhead.
 * A player card slams open beside a giant gradient MVP word while three stats count up on the card.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { MvpCard as deRemocn } from "./mvp-card.remocn.js";

export const MvpCardDef: DefRemocn = { name: "mvp-card", tipo: "componente", componente: deRemocn, fps: 30, frames: 105, width: 1280, height: 720, fuentes: ["Inter","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MvpCardProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "MVP" */
  title?: string;
  /** Kicker; por defecto "Most valuable player" */
  kicker?: string;
  /** Event; por defecto "Grand final 2026" */
  event?: string;
  /** Role; por defecto "Carry" */
  role?: string;
  /** Number; por defecto "01" */
  number?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, kicker, event, role, number, stats, accent, theme, speed. */
export default function MvpCard(props: IslaProps & { props?: MvpCardProps }) {
  return <IslaReact def={MvpCardDef} {...props} />;
}
