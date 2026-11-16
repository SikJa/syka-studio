/*
 * Collab Lockup: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/collab-lockup
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Instrument Serif, Manrope) y el cuadro lo da el playhead.
 * Two logos glide together and join with a multiplication sign under a glowing arc, with a caption.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { CollabLockup as deRemocn } from "./collab-lockup.remocn.js";

export const CollabLockupDef: DefRemocn = { name: "collab-lockup", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Instrument Serif","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type CollabLockupProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Caption; por defecto "Launch videos, rendered from every Kitebase workspace." */
  caption?: string;
  /** Joiner; por defecto "×" */
  joiner?: "×" | "&";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): left, right, leftLogo, rightLogo, joiner, caption, accent, theme, speed. */
export default function CollabLockup(props: IslaProps & { props?: CollabLockupProps }) {
  return <IslaReact def={CollabLockupDef} {...props} />;
}
