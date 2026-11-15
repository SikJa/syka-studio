/*
 * Mobile Paywall: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn/mobile-paywall
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * El fondo gsh (WebGL) lo dibuja IslaGsh en un <surface> nativo debajo de la caja, con el motor de remocn.
 * las tipografías usan las que trae Syka (Figtree) y el cuadro lo da el playhead.
 * A phone paywall selects a plan and shows a Welcome to Pro confirmation
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { type DefRemocn, type IslaProps } from "./isla-react";
import { IslaGsh } from "./isla-gsh";
import { MobilePaywall as deRemocn } from "./mobile-paywall.remocn.js";

export const MobilePaywallDef: DefRemocn = { name: "mobile-paywall", tipo: "componente", componente: deRemocn, fps: 30, frames: 250, width: 1280, height: 720, fuentes: ["Figtree"] };

/** Controles de config.ts: valor por defecto y rango de cada uno. */
export type MobilePaywallProps = {
  /** Theme; por defecto "light" */
  theme?: "light" | "dark";
  /** Accent; por defecto "#3B5BFD" */
  accent?: string;
  /** App name; por defecto "remocn Pro" */
  appName?: string;
  /** Title; por defecto "Ship launch videos in minutes" */
  title?: string;
  /** Cta; por defecto "Start free for 7 days" */
  cta?: string;
  /** Account; por defecto "maya@kitebase.dev" */
  account?: string;
  /** Speed; por defecto 1; de 0.25 a 4 */
  speed?: number;
  [otra: string]: unknown;
};

/** Props del componente (van en `props`): appName, title, features, plans, cta, account, dates, lines, accent, speed, theme, ground, groundParams. */
export default function MobilePaywall(props: IslaProps & { props?: MobilePaywallProps }) {
  return <IslaGsh def={MobilePaywallDef} {...props} />;
}
