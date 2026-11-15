/*
 * Macro Tab Name: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/macro-tab-name
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (InterTight -> Inter) y el cuadro lo da el playhead.
 * A macro close-up of a document tab where a cursor clicks in and the tab name types out.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { MacroTabName as deRemocn } from "./macro-tab-name.remocn.js";

export const MacroTabNameDef: DefRemocn = { name: "macro-tab-name", tipo: "componente", componente: deRemocn, fps: 30, frames: 108, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MacroTabNameProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "Launch Assets" */
  name?: string;
  /** Doc meta; por defecto "Edited 2 min ago · 14 files" */
  docMeta?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, name, neighbors, path, docMeta, docBody, ground, groundParams. */
export default function MacroTabName(props: IslaProps & { props?: MacroTabNameProps }) {
  return <IslaGsh def={MacroTabNameDef} {...props} />;
}
