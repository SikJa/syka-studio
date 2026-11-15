/*
 * Feature Flag Rollout: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/feature-flag-rollout
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree, Geist Mono) y el cuadro lo da el playhead.
 * A feature flag switches on and ramps 5%, 25%, then 100% while guardrail charts and an audit log update.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { FeatureFlagRollout as deRemocn } from "./feature-flag-rollout.remocn.js";

export const FeatureFlagRolloutDef: DefRemocn = { name: "feature-flag-rollout", tipo: "componente", componente: deRemocn, fps: 30, frames: 186, width: 1280, height: 720, fuentes: ["Figtree","Geist Mono"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type FeatureFlagRolloutProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Flag name; por defecto "New checkout flow" */
  flagName?: string;
  /** Flag key; por defecto "new-checkout-flow" */
  flagKey?: string;
  /** Environment; por defecto "Production" */
  environment?: string;
  /** Actor; por defecto "Maya Chen" */
  actor?: string;
  /** Total users; por defecto 42800; de 0 a 128400 */
  totalUsers?: number;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): flagName, flagKey, environment, steps, totalUsers, actor, history, metrics, workspace, theme, accent, speed, ground, groundParams. */
export default function FeatureFlagRollout(props: IslaProps & { props?: FeatureFlagRolloutProps }) {
  return <IslaGsh def={FeatureFlagRolloutDef} {...props} />;
}
