/*
 * Design Audit: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/design-audit
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (no pide ninguna) y el cuadro lo da el playhead.
 * A full design review in one scene, from red redlines and issue boxes through a scan that ships the fix to a close-up with specs and tokens
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { DesignAudit as deRemocn } from "./design-audit.remocn.js";

export const DesignAuditDef: DefRemocn = { name: "design-audit", tipo: "componente", componente: deRemocn, fps: 30, frames: 340, width: 1280, height: 720, fuentes: [] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DesignAuditProps = {
  /** Brand; por defecto "Synergy" */
  brand?: string;
  /** Audit; por defecto "#FB3748" */
  auditColor?: string;
  /** Fix; por defecto "#335CFF" */
  fixColor?: string;
  /** Scan; por defecto "#7D52F4" */
  scanColor?: string;
  /** Background; por defecto "#EDEDEF" */
  background?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): before, after, beforeMarks, issues, afterMarks, focus, guides, steps, brand, versions, auditColor, fixColor, scanColor, background, speed. */
export default function DesignAudit(props: IslaProps & { props?: DesignAuditProps }) {
  return <IslaReact def={DesignAuditDef} {...props} />;
}
