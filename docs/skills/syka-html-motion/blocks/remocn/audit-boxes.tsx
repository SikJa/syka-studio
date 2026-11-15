/*
 * Audit Boxes: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/audit-boxes
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * Off-spec elements of a UI get traced with red boxes and labelled with the fix each one needs
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { AuditBoxes as deRemocn } from "./audit-boxes.remocn.js";

export const AuditBoxesDef: DefRemocn = { name: "audit-boxes", tipo: "componente", componente: deRemocn, fps: 30, frames: 83, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type AuditBoxesProps = {
  /** Marks; por defecto "#FB3748" */
  color?: string;
  /** Background; por defecto "#EDEDEF" */
  background?: string;
  /** Counter label; por defecto "issues" */
  counterLabel?: string;
  /** Stagger; por defecto 4; de 1 a 12 */
  stagger?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): children, issues, color, background, counterLabel, stagger, speed. */
export default function AuditBoxes(props: IslaProps & { props?: AuditBoxesProps }) {
  return <IslaReact def={AuditBoxesDef} {...props} />;
}
