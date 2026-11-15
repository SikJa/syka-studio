/*
 * Chaos to Order: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/chaos-to-order
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Inter) y el cuadro lo da el playhead.
 * Scattered windows, notes and toasts drop in, then snap into an organized issue tracker.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ChaosToOrder as deRemocn } from "./chaos-to-order.remocn.js";

export const ChaosToOrderDef: DefRemocn = { name: "chaos-to-order", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ChaosToOrderProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): items, children, accent, speed, theme. */
export default function ChaosToOrder(props: IslaProps & { props?: ChaosToOrderProps }) {
  return <IslaReact def={ChaosToOrderDef} {...props} />;
}
