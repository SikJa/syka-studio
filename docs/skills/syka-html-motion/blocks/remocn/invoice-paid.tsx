/*
 * Invoice Paid: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/invoice-paid
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * An invoice gets stamped PAID while a payout notification arrives
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { InvoicePaid as deRemocn } from "./invoice-paid.remocn.js";

export const InvoicePaidDef: DefRemocn = { name: "invoice-paid", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Geist"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type InvoicePaidProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Sender; por defecto "Halcyon Studio" */
  sender?: string;
  /** Customer; por defecto "Kitebase, Inc." */
  customer?: string;
  /** Customer email; por defecto "ap@kitebase.com" */
  customerEmail?: string;
  /** Customer address; por defecto "2100 Market St, SF" */
  customerAddress?: string;
  /** Number; por defecto "INV-2041" */
  number?: string;
  /** Issued; por defecto "Oct 24, 2026" */
  issued?: string;
  /** Due; por defecto "Nov 7, 2026" */
  due?: string;
  /** Payout account; por defecto "Business Checking ••4821" */
  payoutAccount?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): sender, customer, customerEmail, customerAddress, number, issued, due, lines, events, payoutAccount, payoutArrival, payoutFee, currency, theme, accent, speed, ground, groundParams. */
export default function InvoicePaid(props: IslaProps & { props?: InvoicePaidProps }) {
  return <IslaGsh def={InvoicePaidDef} {...props} />;
}
