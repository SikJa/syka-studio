/*
 * Invite Team: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/invite-team
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Hanken Grotesk) y el cuadro lo da el playhead.
 * An invite field types emails, sends invites and a toast confirms in a project list
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { InviteTeam as deRemocn } from "./invite-team.remocn.js";

export const InviteTeamDef: DefRemocn = { name: "invite-team", tipo: "componente", componente: deRemocn, fps: 30, frames: 215, width: 1280, height: 720, fuentes: ["Hanken Grotesk"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type InviteTeamProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** Role; por defecto "Editor" */
  role?: string;
  /** Workspace; por defecto "Kitebase" */
  workspace?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): emails, role, workspace, images, theme, accent, speed, ground, groundParams. */
export default function InviteTeam(props: IslaProps & { props?: InviteTeamProps }) {
  return <IslaGsh def={InviteTeamDef} {...props} />;
}
