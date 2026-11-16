/*
 * Tally Marks: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/tally-marks
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Fraunces -> Instrument Serif) y el cuadro lo da el playhead.
 * Hand-drawn tally marks fill rows, straighten into neat groups and resolve into a counted total.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { TallyMarks as deRemocn } from "./tally-marks.remocn.js";

export const TallyMarksDef: DefRemocn = { name: "tally-marks", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type TallyMarksProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Label; por defecto "videos rendered on launch day" */
  label?: string;
  /** Value; por defecto 1240; de 0 a 3720 */
  value?: number;
  /** Rows; por defecto 4; de 0 a 12 */
  rows?: number;
  /** Groups per row; por defecto 9; de 0 a 27 */
  groupsPerRow?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, label, rows, groupsPerRow, accent, theme, speed. */
export default function TallyMarks(props: IslaProps & { props?: TallyMarksProps }) {
  return <IslaReact def={TallyMarksDef} {...props} />;
}
