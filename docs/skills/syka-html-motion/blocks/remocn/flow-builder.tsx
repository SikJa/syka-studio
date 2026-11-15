/*
 * Flow Builder: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/flow-builder
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist Mono, Hanken Grotesk) y el cuadro lo da el playhead.
 * A workflow canvas drops nodes, connects them, runs a packet through, and publishes with a toast.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { FlowBuilder as deRemocn } from "./flow-builder.remocn.js";

export const FlowBuilderDef: DefRemocn = { name: "flow-builder", tipo: "componente", componente: deRemocn, fps: 30, frames: 205, width: 1280, height: 720, fuentes: ["Geist Mono","Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FlowBuilderProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Welcome new signups" */
  title?: string;
  /** Workspace; por defecto "remocn" */
  workspace?: string;
  /** Toast; por defecto "Live · runs on every signup" */
  toast?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): nodes, title, workspace, toast, theme, accent, speed, ground, groundParams. */
export default function FlowBuilder(props: IslaProps & { props?: FlowBuilderProps }) {
  return <IslaGsh def={FlowBuilderDef} {...props} />;
}
