/*
 * SettingsToggleFlow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn-ui/settings-toggle-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * Two-column settings card with a blur-in entrance and a cursor-driven switch, select, slider, and save
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { SettingsToggleFlow as deRemocn } from "./settings-toggle-flow.remocn.js";

export const SettingsToggleFlowDef: DefRemocn = { name: "settings-toggle-flow", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist"] };

/** Props del componente (van en `props`): title, description, rows, selectItems, saveLabel, toastTitle, theme. */
export default function SettingsToggleFlow(props: IslaProps) {
  return <IslaReact def={SettingsToggleFlowDef} {...props} />;
}
