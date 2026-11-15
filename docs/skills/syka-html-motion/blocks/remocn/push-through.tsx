/*
 * Push Through: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/push-through
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Dolly through the outgoing scene while the next one approaches from the depth
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { MuestraTransicion, type DefRemocn, type IslaProps } from "./isla-react";
import { pushThrough as deRemocn } from "./push-through.remocn.js";

export const PushThroughDef: DefRemocn = { name: "push-through", tipo: "transicion", presentacion: deRemocn, fps: 30, frames: 40, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PushThroughProps = {
  /** Zoom; por defecto 2.4; de 1.5 a 4 */
  zoom?: number;
  /** Blur; por defecto 14; de 0 a 30 */
  blur?: number;
  [otra: string]: unknown;
};

/** La transición sola, entre dos tarjetas de muestra. Para usarla entre escenas: SecuenciaReact con { transicion: PushThroughDef }. Props: zoom, blur. */
export default function PushThrough(props: IslaProps & { props?: PushThroughProps }) {
  return <MuestraTransicion def={PushThroughDef} {...props} />;
}
