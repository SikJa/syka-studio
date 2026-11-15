/*
 * v0: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/v0
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Inter) y el cuadro lo da el playhead.
 * Animated Vercel v0 composer that types a prompt and morphs the mic button into a send button
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { V0 as deRemocn } from "./v0.remocn.js";

export const V0Def: DefRemocn = { name: "v0", tipo: "componente", componente: deRemocn, fps: 30, frames: 150, width: 1280, height: 720, fuentes: ["Inter"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type V0Props = {
  /** Greeting; por defecto "What do you want to create?" */
  greeting?: string;
  /** Placeholder; por defecto "Ask v0 to build…" */
  placeholder?: string;
  /** Prompt; por defecto "a landing page for my SaaS with pricing and testimonials" */
  prompt?: string;
  /** Model; por defecto "v0 Max" */
  modelName?: string;
  /** Project; por defecto "Project" */
  projectName?: string;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): greeting, placeholder, prompt, modelName, projectName, speed. */
export default function V0(props: IslaProps & { props?: V0Props }) {
  return <IslaReact def={V0Def} {...props} />;
}
