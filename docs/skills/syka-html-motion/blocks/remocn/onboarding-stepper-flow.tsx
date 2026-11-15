/*
 * Onboarding Stepper Flow: componente de remocn (MIT) traído a Syka por scripts/import-remocn.mjs.
 * Origen: https://github.com/Remocn/remocn/tree/1d15141/registry/remocn-ui/onboarding-stepper-flow
 * Copyright (c) 2026 Remocn. Licencia MIT: ver LICENSE-remocn.txt en esta carpeta.
 *
 * Cambios de Syka: sus imports de Remotion apuntan a ./isla (implementación propia de Syka, sin código de Remotion),
 * las tipografías usan las que trae Syka (Geist) y el cuadro lo da el playhead.
 * A multi-step onboarding scene where a stepper advances through form panels and finishes on a success state
 *
 * Archivo generado: para cambiarlo, editá el origen y volvé a importar.
 */

import { IslaReact, type DefRemocn, type IslaProps } from "./isla-react";
import { OnboardingStepperFlow as deRemocn } from "./onboarding-stepper-flow.remocn.js";

export const OnboardingStepperFlowDef: DefRemocn = { name: "onboarding-stepper-flow", tipo: "componente", componente: deRemocn, fps: 30, frames: 175, width: 1280, height: 720, fuentes: ["Geist"] };

/** Props del componente (van en `props`): steps, name, plans, nextLabel, finishLabel, theme. */
export default function OnboardingStepperFlow(props: IslaProps) {
  return <IslaReact def={OnboardingStepperFlowDef} {...props} />;
}
