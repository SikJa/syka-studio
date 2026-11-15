/*
 * Layout Guides: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/layout-guides
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Dashed column guides drop over a grid, one column fills with a label and a now line slides across
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LayoutGuides as deRemocn } from "./layout-guides.remocn.js";

export const LayoutGuidesDef: DefRemocn = { name: "layout-guides", tipo: "componente", componente: deRemocn, fps: 30, frames: 81, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LayoutGuidesProps = {
  /** Guides; por defecto "#335CFF" */
  color?: string;
  /** Now line; por defecto "#7D52F4" */
  nowColor?: string;
  /** Background; por defecto "#EDEDEF" */
  background?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): children, guides, color, nowColor, background, speed. */
export default function LayoutGuides(props: IslaProps & { props?: LayoutGuidesProps }) {
  return <IslaReact def={LayoutGuidesDef} {...props} />;
}
