/*
 * Cart Add: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/cart-add
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Instrument Sans, Instrument Serif) y el cuadro lo da el playhead.
 * A shop page picks a color and size, then a cart drawer slides in with Checkout
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { CartAdd as deRemocn } from "./cart-add.remocn.js";

export const CartAddDef: DefRemocn = { name: "cart-add", tipo: "componente", componente: deRemocn, fps: 30, frames: 200, width: 1280, height: 720, fuentes: ["Instrument Sans","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CartAddProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Brand; por defecto "fernway" */
  brand?: string;
  /** Product; por defecto "Summit Bottle" */
  product?: string;
  /** Category; por defecto "Drinkware" */
  category?: string;
  /** Description; por defecto "Double-wall steel keeps drinks cold for 24 hours. Leak-proof cap, powder-coat finish that never sweats." */
  description?: string;
  /** Reviews; por defecto "2,184" */
  reviews?: string;
  /** Currency; por defecto "$" */
  currency?: string;
  /** Rating; por defecto 4.8; de 0 a 14.4 */
  rating?: number;
  /** Start color; por defecto 0; de 0 a 10 */
  startColor?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): brand, url, product, category, description, rating, reviews, colors, sizes, startColor, pickColor, startSize, pickSize, images, currency, freeShippingAt, theme, accent, speed, ground, groundParams. */
export default function CartAdd(props: IslaProps & { props?: CartAddProps }) {
  return <IslaGsh def={CartAddDef} {...props} />;
}
