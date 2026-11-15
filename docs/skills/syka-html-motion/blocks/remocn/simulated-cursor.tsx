/*
 * Simulated Cursor: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/simulated-cursor
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * A synthetic mouse cursor that travels between waypoints and fires a click ripple, for narrating a UI on screen
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SimulatedCursor as deRemocn } from "./simulated-cursor.remocn.js";

export const SimulatedCursorDef: DefRemocn = { name: "simulated-cursor", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type SimulatedCursorProps = {
  /** Color; por defecto "#ffffff" */
  color?: string;
  /** Size; por defecto 32; de 12 a 96 */
  size?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): points, color, size, speed, className. */
export default function SimulatedCursor(props: IslaProps & { props?: SimulatedCursorProps }) {
  return <IslaReact def={SimulatedCursorDef} {...props} />;
}
