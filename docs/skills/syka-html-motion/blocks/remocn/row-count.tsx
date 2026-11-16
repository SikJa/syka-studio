/*
 * Row Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/row-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (IBMPlexSans -> Inter) y el cuadro lo da el playhead.
 * A big number rolls up across stacked ruled rows, adding a row at each thousands group.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { RowCount as deRemocn } from "./row-count.remocn.js";

export const RowCountDef: DefRemocn = { name: "row-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 130, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type RowCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Label; por defecto "frames rendered in every region, every night" */
  label?: string;
  /** Value; por defecto 27300000; de 0 a 81900000 */
  value?: number;
  /** From; por defecto 1; de 0 a 10 */
  from?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, prefix, label, accent, background, speed, theme. */
export default function RowCount(props: IslaProps & { props?: RowCountProps }) {
  return <IslaReact def={RowCountDef} {...props} />;
}
