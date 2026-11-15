/*
 * Scan Fix: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/scan-fix
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * A scan band sweeps down a screen and leaves the fixed build behind it, red redlines turning blue and the version chip flipping
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { ScanFix as deRemocn } from "./scan-fix.remocn.js";

export const ScanFixDef: DefRemocn = { name: "scan-fix", tipo: "componente", componente: deRemocn, fps: 30, frames: 127, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type ScanFixProps = {
  /** Brand; por defecto "Synergy" */
  brand?: string;
  /** Scan; por defecto "#7D52F4" */
  scanColor?: string;
  /** Before; por defecto "#FB3748" */
  beforeColor?: string;
  /** After; por defecto "#335CFF" */
  afterColor?: string;
  /** Background; por defecto "#EDEDEF" */
  background?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): before, after, brand, versions, scanColor, beforeColor, afterColor, background, speed. */
export default function ScanFix(props: IslaProps & { props?: ScanFixProps }) {
  return <IslaReact def={ScanFixDef} {...props} />;
}
