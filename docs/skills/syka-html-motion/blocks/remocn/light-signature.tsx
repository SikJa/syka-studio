/*
 * Light Signature: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/light-signature
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A red light streak chases across the wordmark under an eyebrow, with a tagline below.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { LightSignature as deRemocn } from "./light-signature.remocn.js";

export const LightSignatureDef: DefRemocn = { name: "light-signature", tipo: "componente", componente: deRemocn, fps: 30, frames: 120, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type LightSignatureProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Eyebrow; por defecto "The all-new" */
  eyebrow?: string;
  /** Name; por defecto "remocn" */
  name?: string;
  /** Tagline; por defecto "Launch-video scenes, ready to render." */
  tagline?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): eyebrow, name, logo, tagline, lightColor, accent, background, speed, theme. */
export default function LightSignature(props: IslaProps & { props?: LightSignatureProps }) {
  return <IslaReact def={LightSignatureDef} {...props} />;
}
