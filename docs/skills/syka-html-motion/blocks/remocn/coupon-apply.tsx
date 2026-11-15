/*
 * Coupon Apply: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/coupon-apply
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans) y el cuadro lo da el playhead.
 * A checkout order summary rejects one coupon, accepts another and the total drops
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CouponApply as deRemocn } from "./coupon-apply.remocn.js";

export const CouponApplyDef: DefRemocn = { name: "coupon-apply", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Instrument Sans"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CouponApplyProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Merchant; por defecto "Lumen" */
  merchant?: string;
  /** Invalid code; por defecto "LAUNCH" */
  invalidCode?: string;
  /** Code; por defecto "LAUNCH24" */
  code?: string;
  /** Currency; por defecto "$" */
  currency?: string;
  /** Pay label; por defecto "Subscribe" */
  payLabel?: string;
  /** Email; por defecto "maya@kitebase.com" */
  email?: string;
  /** Cardholder; por defecto "Maya Chen" */
  cardholder?: string;
  /** Percent off; por defecto 10; de 0 a 30 */
  percentOff?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): merchant, items, invalidCode, code, percentOff, currency, payLabel, email, cardholder, theme, accent, speed, ground, groundParams. */
export default function CouponApply(props: IslaProps & { props?: CouponApplyProps }) {
  return <IslaGsh def={CouponApplyDef} {...props} />;
}
