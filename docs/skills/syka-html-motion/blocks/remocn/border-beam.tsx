/*
 * Border Beam: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/border-beam
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Geist, Geist Mono, Manrope) y el cuadro lo da el playhead.
 * A beam of light laps the border of a dark card, which then reveals a logo, title, description and command.
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { BorderBeam as deRemocn } from "./border-beam.remocn.js";

export const BorderBeamDef: DefRemocn = { name: "border-beam", tipo: "componente", componente: deRemocn, fps: 30, frames: 180, width: 1280, height: 720, fuentes: ["Geist","Geist Mono","Manrope"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type BorderBeamProps = {
  /** Theme; por defecto "dark" */
  theme?: "dark" | "light";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Title; por defecto "Version 2.0" */
  title?: string;
  /** Description; por defecto "Launch videos, written in React. Installed like shadcn." */
  description?: string;
  /** Command; por defecto "npx shadcn add @remocn/launch-film" */
  command?: string;
  /** Show logo; por defecto true */
  showLogo?: boolean;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): title, description, command, showLogo, accent, speed, theme, ground, groundParams. */
export default function BorderBeam(props: IslaProps & { props?: BorderBeamProps }) {
  return <IslaGsh def={BorderBeamDef} {...props} />;
}
