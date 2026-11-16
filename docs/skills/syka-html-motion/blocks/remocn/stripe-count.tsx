/*
 * Stripe Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/stripe-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (FamiljenGrotesk -> Inter) y el cuadro lo da el playhead.
 * A figure counts up on a bold full-bleed color field as stripes fill its outline, under a caption band.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { StripeCount as deRemocn } from "./stripe-count.remocn.js";

export const StripeCountDef: DefRemocn = { name: "stripe-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type StripeCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "scenes that take your brand colour from one prop" */
  label?: string;
  /** Value; por defecto 184; de 0 a 552 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Stripes; por defecto 12; de 0 a 36 */
  stripes?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, prefix, suffix, label, stripes, accent, background, speed, theme. */
export default function StripeCount(props: IslaProps & { props?: StripeCountProps }) {
  return <IslaReact def={StripeCountDef} {...props} />;
}
