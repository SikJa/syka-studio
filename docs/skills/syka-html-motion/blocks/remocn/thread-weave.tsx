/*
 * Thread Weave: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/thread-weave
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexMono -> JetBrains Mono, Manrope, Space Grotesk) y el cuadro lo da el playhead.
 * A figure or mark is woven row by row on a loom of cream cells, then a caption settles.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ThreadWeave as deRemocn } from "./thread-weave.remocn.js";

export const ThreadWeaveDef: DefRemocn = { name: "thread-weave", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["JetBrains Mono","Manrope","Space Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ThreadWeaveProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Value; por defecto "24" */
  value?: string;
  /** Caption; por defecto "frames per second" */
  caption?: string;
  /** Motif; por defecto "value" */
  motif?: "value" | "mark";
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, motif, caption, accent, speed, theme. */
export default function ThreadWeave(props: IslaProps & { props?: ThreadWeaveProps }) {
  return <IslaReact def={ThreadWeaveDef} {...props} />;
}
