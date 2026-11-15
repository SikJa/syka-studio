/*
 * Device Grows Around: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/device-grows-around
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Sora) y el cuadro lo da el playhead.
 * A live plays counter card grows a device frame around it, with range tabs and delta stats
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { DeviceGrowsAround as deRemocn } from "./device-grows-around.remocn.js";

export const DeviceGrowsAroundDef: DefRemocn = { name: "device-grows-around", tipo: "componente", componente: deRemocn, fps: 30, frames: 186, width: 1280, height: 720, fuentes: ["Sora"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DeviceGrowsAroundProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Name; por defecto "Launch Film" */
  name?: string;
  /** Badge; por defecto "v2" */
  badge?: string;
  /** Subtitle; por defecto "Remocn Studio export" */
  subtitle?: string;
  /** Delta; por defecto "6,904 (16.7%) today" */
  delta?: string;
  /** Metric; por defecto 48213; de 0 a 144639 */
  metric?: number;
  /** Total; por defecto 1284507; de 0 a 3853521 */
  total?: number;
  /** Gain; por defecto 412880; de 0 a 1238640 */
  gain?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): theme, accent, name, badge, subtitle, metric, delta, total, gain, ground, groundParams. */
export default function DeviceGrowsAround(props: IslaProps & { props?: DeviceGrowsAroundProps }) {
  return <IslaGsh def={DeviceGrowsAroundDef} {...props} />;
}
