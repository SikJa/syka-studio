/*
 * Pricing Reveal: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pricing-reveal
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Instrument Serif) y el cuadro lo da el playhead.
 * A pricing table highlights the Pro plan and strikes the old price for the new one
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { PricingReveal as deRemocn } from "./pricing-reveal.remocn.js";

export const PricingRevealDef: DefRemocn = { name: "pricing-reveal", tipo: "componente", componente: deRemocn, fps: 30, frames: 105, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PricingRevealProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Currency; por defecto "$" */
  currency?: string;
  /** Discount label; por defecto "−35% launch week" */
  discountLabel?: string;
  /** Badge label; por defecto "Most picked" */
  badgeLabel?: string;
  /** Eyebrow; por defecto "Billed monthly · cancel anytime" */
  eyebrow?: string;
  /** Heading; por defecto "Simple pricing for every launch." */
  heading?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): plans, currency, discountLabel, badgeLabel, eyebrow, heading, theme, accent, speed, ground, groundParams. */
export default function PricingReveal(props: IslaProps & { props?: PricingRevealProps }) {
  return <IslaGsh def={PricingRevealDef} {...props} />;
}
