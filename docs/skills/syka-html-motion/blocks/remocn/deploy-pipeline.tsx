/*
 * Deploy Pipeline: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/deploy-pipeline
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono) y el cuadro lo da el playhead.
 * A deployment page runs a build, streams logs and flips to Ready
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { DeployPipeline as deRemocn } from "./deploy-pipeline.remocn.js";

export const DeployPipelineDef: DefRemocn = { name: "deploy-pipeline", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Geist","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type DeployPipelineProps = {
  /** Theme; por defecto "dark" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Project; por defecto "remocn-web" */
  project?: string;
  /** Deployment id; por defecto "7Hq2xKfaW" */
  deploymentId?: string;
  /** Commit message; por defecto "feat: launch video components" */
  commitMessage?: string;
  /** Commit sha; por defecto "a4f9c21" */
  commitSha?: string;
  /** Branch; por defecto "main" */
  branch?: string;
  /** Domain; por defecto "remocn-web.kitebase.app" */
  domain?: string;
  /** Build seconds; por defecto 21; de 0 a 63 */
  buildSeconds?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): project, deploymentId, commitMessage, commitSha, branch, domain, logs, buildSeconds, preview, accent, speed, theme, ground, groundParams. */
export default function DeployPipeline(props: IslaProps & { props?: DeployPipelineProps }) {
  return <IslaGsh def={DeployPipelineDef} {...props} />;
}
