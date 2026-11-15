/*
 * Table Filter: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/table-filter
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Onest) y el cuadro lo da el playhead.
 * A CRM table filters by a stage, sorts, selects rows, and a bulk-action bar slides up.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { TableFilter as deRemocn } from "./table-filter.remocn.js";

export const TableFilterDef: DefRemocn = { name: "table-filter", tipo: "componente", componente: deRemocn, fps: 30, frames: 220, width: 1280, height: 720, fuentes: ["Onest"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TableFilterProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Companies" */
  title?: string;
  /** Filter attribute; por defecto "Stage" */
  filterAttribute?: string;
  /** Filter value; por defecto "Closed-won" */
  filterValue?: string;
  /** Bulk action; por defecto "Add to sequence" */
  bulkAction?: string;
  /** Workspace; por defecto "remocn" */
  workspace?: string;
  /** Select count; por defecto 3; de 0 a 10 */
  selectCount?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): rows, title, filterAttribute, filterValue, selectCount, bulkAction, workspace, theme, accent, speed, ground, groundParams. */
export default function TableFilter(props: IslaProps & { props?: TableFilterProps }) {
  return <IslaGsh def={TableFilterDef} {...props} />;
}
