/*
 * CheckoutFlow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn-ui/checkout-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A cursor-driven checkout card with a pricing toggle, card input, terms checkbox, and payment confirmation
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CheckoutFlow as deRemocn } from "./checkout-flow.remocn.js";

export const CheckoutFlowDef: DefRemocn = { name: "checkout-flow", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist"] };

/** Props del componente (van en `props`): title, description, plans, cardLabel, cardPlaceholder, termsLabel, payLabel, toastTitle, theme. */
export default function CheckoutFlow(props: IslaProps) {
  return <IslaReact def={CheckoutFlowDef} {...props} />;
}
