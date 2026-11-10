/*
 * Base de motion HTML + GSAP para proyectos de Syka.
 * Copiar a `motion/motion.tsx` del proyecto e importar desde los bloques.
 *
 * - useGsap: una línea de tiempo de GSAP en pausa, llevada al segundo exacto
 *   del playhead en cada cuadro. Preview, scrub, captura y export muestran el
 *   mismo cuadro para el mismo tiempo. `offset` es el segundo de la escena en
 *   que arranca el bloque: cada bloque se escribe desde su propio cero.
 * - EASE: las curvas de docs/brand/video.md.
 * - seeded: aleatorio con semilla. Math.random daría otro resultado en cada
 *   montaje y el export no coincidiría con la preview.
 * - Fuentes: las tipografías incluidas en Syka se cargan cuando un <text>
 *   nativo las usa; un <html> solo no las pide. Este componente las carga
 *   fuera de cuadro.
 *
 * Necesita GSAP instalado en la carpeta del proyecto: `npm i gsap`.
 */

import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";
import { useTicker } from "@diffusionstudio/jsx";
import { createEffect, For, onCleanup, onMount } from "solid-js";

gsap.registerPlugin(CustomEase, SplitText);
// Sin 3D: mientras dura una tween, GSAP usa translate3d y Chromium pasa el nodo a
// una capa propia que html-in-canvas dibuja en la esquina de la caja.
gsap.config({ force3D: false });

export type Timeline = gsap.core.Timeline;

export const EASE = {
  entrance: CustomEase.create("syka-entrance", "0.2,0.75,0.34,0.94"),
  settle: CustomEase.create("syka-settle", "0,0.65,0.51,0.99"),
  travel: CustomEase.create("syka-travel", "1,0.49,0,0.55"),
  exit: CustomEase.create("syka-exit", "1,0.02,0.54,0.42"),
};

export function useGsap(build: (tl: Timeline) => void, options: { offset?: number } = {}): void {
  const { time } = useTicker();
  const offset = options.offset ?? 0;
  let tl: Timeline | undefined;
  let disposed = false;

  // Nunca exactamente 0: un tl.set en la posición 0 recién se aplica cuando el
  // tiempo pasa de 0, y el primer cuadro del bloque saldría sin estado inicial.
  const seek = (t: number) => tl?.seek(Math.max(0.0001, t - offset), false);

  // Después de las fuentes: SplitText y las medidas (offsetWidth) tienen que
  // ver la tipografía real. Export y captura esperan document.fonts.ready
  // antes de cada cuadro, así que la línea de tiempo ya existe en el primero.
  onMount(() => {
    void document.fonts.ready.then(() => {
      if (disposed) return;
      tl = gsap.timeline({ paused: true });
      build(tl);
      seek(time());
    });
  });

  createEffect(() => seek(time()));

  onCleanup(() => {
    disposed = true;
    tl?.kill();
    tl = undefined;
  });
}

/** Mulberry32: la misma `seed` da siempre la misma serie en [0, 1). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function chars(el: HTMLElement): HTMLElement[] {
  return new SplitText(el, { type: "chars" }).chars as HTMLElement[];
}

export function words(el: HTMLElement): HTMLElement[] {
  return new SplitText(el, { type: "words" }).words as HTMLElement[];
}

/** Carga una tipografía incluida en Syka para que el HTML la encuentre. */
export function Fuentes(props: { family: string; weights: number[]; end: number }) {
  return (
    <For each={props.weights}>
      {(weight) => (
        <text x={-4000} y={0} width={40} fontFamily={props.family} fontWeight={weight} fontSize={10} color="#000000" end={props.end}>
          a
        </text>
      )}
    </For>
  );
}

export { gsap };
