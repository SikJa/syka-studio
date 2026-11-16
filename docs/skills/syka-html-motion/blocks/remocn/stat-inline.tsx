/*
 * Stat Inline: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stat-inline
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A large figure appears alone, then slides into place inside a sentence as the other words rise in.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { StatInline as deRemocn } from "./stat-inline.remocn.js";

export const StatInlineDef: DefRemocn = { name: "stat-inline", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StatInlineProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "12,480" */
  value?: string;
  /** Text; por defecto "Builders shipped {value} launch videos with remocn this year." */
  text?: string;
  /** Label; por defecto "Launch videos shipped" */
  label?: string;
  /** Align; por defecto "left" */
  align?: "left" | "center";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, text, label, align, accent, background, speed, theme. */
export default function StatInline(props: IslaProps & { props?: StatInlineProps }) {
  return <IslaReact def={StatInlineDef} {...props} />;
}
