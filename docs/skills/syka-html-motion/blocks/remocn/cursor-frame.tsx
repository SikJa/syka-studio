/*
 * Cursor Frame: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/cursor-frame
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A selection frame with handles and a size badge is dragged and resized around a headline, rewrapping it.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CursorFrame as deRemocn } from "./cursor-frame.remocn.js";

export const CursorFrameDef: DefRemocn = { name: "cursor-frame", tipo: "componente", componente: deRemocn, fps: 30, frames: 230, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CursorFrameProps = {
  /** Theme; por defecto "light" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Launch videos, in code." */
  title?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, accent, theme, speed. */
export default function CursorFrame(props: IslaProps & { props?: CursorFrameProps }) {
  return <IslaReact def={CursorFrameDef} {...props} />;
}
