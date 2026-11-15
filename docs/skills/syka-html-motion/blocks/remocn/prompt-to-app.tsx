/*
 * Prompt to App: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/prompt-to-app
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Instrument Serif) y el cuadro lo da el playhead.
 * A prompt types into a chat, files are written, and a site preview builds and deploys
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { PromptToApp as deRemocn } from "./prompt-to-app.remocn.js";

export const PromptToAppDef: DefRemocn = { name: "prompt-to-app", tipo: "componente", componente: deRemocn, fps: 30, frames: 314, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Instrument Serif"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type PromptToAppProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Done message; por defecto "Fernway is ready. The booking button links to your reservations page." */
  doneMessage?: string;
  /** Project name; por defecto "fernway-site" */
  projectName?: string;
  /** Deploy url; por defecto "fernway.remocn.app" */
  deployUrl?: string;
  /** Site name; por defecto "Fernway" */
  siteName?: string;
  /** Site eyebrow; por defecto "Wine bar · Open late" */
  siteEyebrow?: string;
  /** Site headline; por defecto "Natural wine, small plates, one long table." */
  siteHeadline?: string;
  /** Site body; por defecto "Low-intervention bottles and seasonal plates in the Mission. Walk-ins welcome until 10." */
  siteBody?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): prompt, plan, files, doneMessage, projectName, deployUrl, siteName, siteEyebrow, siteHeadline, siteBody, siteLinks, pours, children, theme, accent, speed, ground, groundParams. */
export default function PromptToApp(props: IslaProps & { props?: PromptToAppProps }) {
  return <IslaGsh def={PromptToAppDef} {...props} />;
}
