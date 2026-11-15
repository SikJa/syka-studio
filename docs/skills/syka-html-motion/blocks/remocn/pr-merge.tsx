/*
 * PR Merge: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/pr-merge
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A pull request's checks pass one by one, a cursor merges it, and the branch is offered for deletion.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { PrMerge as deRemocn } from "./pr-merge.remocn.js";

export const PrMergeDef: DefRemocn = { name: "pr-merge", tipo: "componente", componente: deRemocn, fps: 30, frames: 210, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PrMergeProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Repo; por defecto "remocn/remocn" */
  repo?: string;
  /** Title; por defecto "Add launch pack" */
  title?: string;
  /** Author; por defecto "maya-chen" */
  author?: string;
  /** Reviewer; por defecto "leo-park" */
  reviewer?: string;
  /** Branch; por defecto "feat/launch-pack" */
  branch?: string;
  /** Base; por defecto "main" */
  base?: string;
  /** Merge sha; por defecto "3f2a9c1" */
  mergeSha?: string;
  /** Number; por defecto 312; de 0 a 936 */
  number?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): repo, title, number, author, reviewer, branch, base, commits, checks, additions, deletions, mergeSha, accent, speed, theme, ground, groundParams. */
export default function PrMerge(props: IslaProps & { props?: PrMergeProps }) {
  return <IslaGsh def={PrMergeDef} {...props} />;
}
