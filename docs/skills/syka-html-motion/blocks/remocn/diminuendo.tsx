/*
 * Diminuendo: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/diminuendo
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Arimo -> Inter) y el cuadro lo da el playhead.
 * Huge counter climbs to 860,000 while each trailing digit group fades quieter than the last
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { Diminuendo as deRemocn } from "./diminuendo.remocn.js";

export const DiminuendoDef: DefRemocn = { name: "diminuendo", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DiminuendoProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#8ACE00" */
  accent?: string;
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "frames rendered from the registry last month" */
  label?: string;
  /** Separator; por defecto "," */
  separator?: string;
  /** Value; por defecto 860000; de 0 a 2580000 */
  value?: number;
  /** From; por defecto 0; de 0 a 10 */
  from?: number;
  /** Ratio; por defecto 0.8; de 0 a 2.4 */
  ratio?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, prefix, suffix, label, ratio, separator, accent, background, speed, theme. */
export default function Diminuendo(props: IslaProps & { props?: DiminuendoProps }) {
  return <IslaReact def={DiminuendoDef} {...props} />;
}
