/*
 * Cursor Gravity: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/cursor-gravity
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * A rounded triangular cursor tugs a button out of the screen edge with pulsed elastic resistance
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CursorGravity as deRemocn } from "./cursor-gravity.remocn.js";

export const CursorGravityDef: DefRemocn = { name: "cursor-gravity", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CursorGravityProps = {
  /** Button label; por defecto "Create something" */
  label?: string;
  /** Pull tension; por defecto 1; de 0 a 1.5 */
  tension?: number;
  /** Cursor; por defecto "#fffaf0" */
  cursorColor?: string;
  /** Button; por defecto "#fffaf0" */
  color?: string;
  /** Button text; por defecto "#32153c" */
  textColor?: string;
  /** Background; por defecto "#a800b7" */
  backgroundColor?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): children, label, tension, cursorColor, color, textColor, backgroundColor, speed, className. */
export default function CursorGravity(props: IslaProps & { props?: CursorGravityProps }) {
  return <IslaReact def={CursorGravityDef} {...props} />;
}
