/*
 * Fuchidori Count: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/fuchidori-count
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (ZenKakuGothicNew -> Inter) y el cuadro lo da el playhead.
 * A sticker-style counter whose digits gain stacked red outline borders, landing on 4,096
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { FuchidoriCount as deRemocn } from "./fuchidori-count.remocn.js";

export const FuchidoriCountDef: DefRemocn = { name: "fuchidori-count", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FuchidoriCountProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Prefix; por defecto "" */
  prefix?: string;
  /** Suffix; por defecto "" */
  suffix?: string;
  /** Label; por defecto "captions styled without opening an editor" */
  label?: string;
  /** Value; por defecto 4096; de 0 a 12288 */
  value?: number;
  /** From; por defecto 1; de 0 a 10 */
  from?: number;
  /** Max borders; por defecto 4; de 0 a 12 */
  maxBorders?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): value, from, prefix, suffix, label, maxBorders, colors, accent, background, speed, theme. */
export default function FuchidoriCount(props: IslaProps & { props?: FuchidoriCountProps }) {
  return <IslaReact def={FuchidoriCountDef} {...props} />;
}
