/*
 * Keystroke: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/keystroke
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Physical keycaps that press, hold and spring back in real order, a shortcut overlay for keyboard-first product demos
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Keystroke as deRemocn } from "./keystroke.remocn.js";

export const KeystrokeDef: DefRemocn = { name: "keystroke", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type KeystrokeProps = {
  /** Platform; por defecto "mac" */
  platform?: "mac" | "windows";
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#0a84ff" */
  accent?: string;
  /** Key size; por defecto 64; de 32 a 128 */
  size?: number;
  /** Linger; por defecto 30; de 0 a 90 */
  linger?: number;
  /** Center x; por defecto 0.5; de 0 a 1 */
  x?: number;
  /** Center y; por defecto 0.86; de 0 a 1 */
  y?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): steps, platform, theme, accent, x, y, size, linger, speed, className. */
export default function Keystroke(props: IslaProps & { props?: KeystrokeProps }) {
  return <IslaReact def={KeystrokeDef} {...props} />;
}
