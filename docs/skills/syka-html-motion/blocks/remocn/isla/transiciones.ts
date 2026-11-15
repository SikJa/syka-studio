/*
 * Transiciones entre escenas de una isla, escritas por Syka: mismos nombres que usan los componentes de remocn
 * (TransitionSeries, linearTiming, springTiming y la forma de una "presentación"), con implementación propia.
 * No contiene código de Remotion ni de @remotion/transitions.
 *
 * Una presentación es `{ component, props }`. El componente envuelve a cada una de las dos escenas y recibe
 * `presentationProgress` (0 a 1), `presentationDirection` ("entering" o "exiting") y `passedProps`. Las
 * transiciones de remocn son eso: cómo se ve la escena que sale y la que entra para cada avance.
 */

import { createElement, Fragment, type ComponentType, type ReactElement, type ReactNode } from "react";
import { AbsoluteFill, Easing, hijosDeSerie, interpolate, measureSpring, Sequence, spring, useCurrentFrame, useVideoConfig, type SpringConfig } from "./cuadros";

export type TransitionTiming = { getDurationInFrames: (options: { fps: number }) => number; getProgress: (options: { frame: number; fps: number }) => number };

export type TransitionPresentationComponentProps<P extends Record<string, unknown> = Record<string, unknown>> = {
  presentationProgress: number;
  presentationDirection: "entering" | "exiting";
  presentationDurationInFrames: number;
  passedProps: P;
  children: ReactNode;
  onTeardown?: () => void;
  bitmap?: null;
};

export type TransitionPresentation<P extends Record<string, unknown> = Record<string, unknown>> = { component: ComponentType<TransitionPresentationComponentProps<P>>; props: P };

/** Avance parejo durante `durationInFrames`, con una curva opcional. */
export function linearTiming(options: { durationInFrames: number; easing?: (t: number) => number }): TransitionTiming {
  return {
    getDurationInFrames: () => options.durationInFrames,
    getProgress: ({ frame }) => interpolate(frame, [0, options.durationInFrames], [0, 1], { easing: options.easing ?? Easing.linear, extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  };
}

/** Avance con un resorte. Sin `durationInFrames` dura lo que el resorte tarda en asentarse. */
export function springTiming(options: { config?: SpringConfig; durationInFrames?: number; durationRestThreshold?: number; reverse?: boolean } = {}): TransitionTiming {
  const duracion = (fps: number) => options.durationInFrames ?? measureSpring({ fps, config: options.config, threshold: options.durationRestThreshold });
  return {
    getDurationInFrames: ({ fps }) => duracion(fps),
    getProgress: ({ frame, fps }) => {
      const avance = spring({ frame, fps, config: options.config, durationInFrames: options.durationInFrames, durationRestThreshold: options.durationRestThreshold, reverse: options.reverse });
      return options.reverse ? 1 - avance : avance;
    },
  };
}

/** Fundido cruzado: la presentación por defecto. */
function Fundido({ children, presentationDirection, presentationProgress }: TransitionPresentationComponentProps): ReactElement {
  return createElement(AbsoluteFill, { style: { opacity: presentationDirection === "entering" ? presentationProgress : 1 } }, children);
}
export const fade = (): TransitionPresentation => ({ component: Fundido, props: {} });

type TransitionProps = { presentation?: TransitionPresentation<any>; timing: TransitionTiming };
type TramoProps = { durationInFrames: number; offset?: number; children?: ReactNode; style?: Record<string, unknown>; className?: string };

function Transition(_props: TransitionProps): ReactElement | null {
  return null;
}
function Tramo(_props: TramoProps): ReactElement | null {
  return null;
}

type Cruce = { desde: number; cuadros: number; presentation: TransitionPresentation; timing: TransitionTiming };
type Parte = { key: string | number; desde: number; cuadros: number; props: TramoProps; entra?: Cruce; sale?: Cruce };

/**
 * Escenas una detrás de otra con transiciones entre medio. Una transición no suma tiempo: las dos escenas que une
 * se pisan durante lo que dura, así que el total es la suma de las escenas menos la de las transiciones.
 */
export function TransitionSeries({ children }: { children?: ReactNode }): ReactElement {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const partes: Parte[] = [];
  let cursor = 0;
  let pendiente: TransitionProps | undefined;

  hijosDeSerie(children).forEach((hijo, i) => {
    if (hijo.type === Transition) {
      pendiente = hijo.props as unknown as TransitionProps;
      return;
    }
    const props = hijo.props as unknown as TramoProps;
    const anterior = partes.at(-1);
    let entra: Cruce | undefined;
    if (pendiente && anterior) {
      const cuadros = pendiente.timing.getDurationInFrames({ fps });
      cursor -= cuadros;
      entra = { desde: cursor, cuadros, presentation: pendiente.presentation ?? fade(), timing: pendiente.timing };
      anterior.sale = entra;
    }
    pendiente = undefined;
    const desde = cursor + (props.offset ?? 0);
    partes.push({ key: hijo.key ?? i, desde, cuadros: props.durationInFrames, props, entra });
    cursor = desde + props.durationInFrames;
  });

  const envolver = (contenido: ReactNode, cruce: Cruce, direccion: "entering" | "exiting"): ReactNode =>
    createElement(
      cruce.presentation.component,
      {
        presentationProgress: cruce.timing.getProgress({ frame: frame - cruce.desde, fps }),
        presentationDirection: direccion,
        presentationDurationInFrames: cruce.cuadros,
        passedProps: cruce.presentation.props ?? {},
      },
      contenido,
    );

  return createElement(
    Fragment,
    null,
    partes.map((parte) => {
      if (frame < parte.desde || frame >= parte.desde + parte.cuadros) return null;
      let contenido: ReactNode = createElement(Sequence, { from: parte.desde, durationInFrames: parte.cuadros, layout: "none" }, parte.props.children);
      const { entra, sale } = parte;
      if (entra && frame < entra.desde + entra.cuadros) contenido = envolver(contenido, entra, "entering");
      if (sale && frame >= sale.desde) contenido = envolver(contenido, sale, "exiting");
      return createElement(AbsoluteFill, { key: parte.key, style: parte.props.style, className: parte.props.className }, contenido);
    }),
  );
}
TransitionSeries.Sequence = Tramo;
TransitionSeries.Transition = Transition;
