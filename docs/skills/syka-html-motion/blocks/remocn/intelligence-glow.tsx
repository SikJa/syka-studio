/*
 * Intelligence Glow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/intelligence-glow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * A question rises in under a breathing edge glow, the light collapses to a rule, and a serif-led answer resolves.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { IntelligenceGlow as deRemocn } from "./intelligence-glow.remocn.js";

export const IntelligenceGlowDef: DefRemocn = { name: "intelligence-glow", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type IntelligenceGlowProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Question; por defecto "Make a launch film for Friday?" */
  question?: string;
  /** Answer lead; por defecto "Done." */
  answerLead?: string;
  /** Answer; por defecto "14 shots, cut to the beat." */
  answer?: string;
  /** Show logo; por defecto true */
  showLogo?: boolean;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): question, answerLead, answer, showLogo, accent, theme, speed. */
export default function IntelligenceGlow(props: IslaProps & { props?: IntelligenceGlowProps }) {
  return <IslaReact def={IntelligenceGlowDef} {...props} />;
}
