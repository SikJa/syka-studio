/*
 * Corre en Syka un bloque de HyperFrames: un archivo de HTML, CSS y GSAP que arma su línea de tiempo en pausa y la
 * registra en `window.__timelines`. Lo monta dentro de una caja <html>, le pasa sus variables y lleva esa línea de
 * tiempo al segundo exacto del playhead, igual que useGsap: preview, captura y export muestran el mismo cuadro.
 *
 * Cada bloque usa ids propios y un #root: acá su `document` y su `window` quedan acotados a su caja, así dos bloques
 * (o dos copias del mismo) conviven en una escena.
 *
 * Copiar a `bloques/bloque-externo.tsx` del proyecto junto con el bloque. Necesita `motion/motion.tsx` y GSAP.
 */

import { useTicker } from "@diffusionstudio/jsx";
import { createEffect, onCleanup, onMount } from "solid-js";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";
import { Fuentes, gsap, type Timeline } from "../motion/motion";

export type BloqueExternoDef = { name: string; duration: number; fonts: string[]; css: string; markup: string; script: string };

export type BloqueExternoProps = {
  id: string;
  start: number;
  end: number;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  /** Las variables del bloque (textos, colores, tiempos); las que falten usan su valor por defecto. */
  vars?: Record<string, unknown>;
};

function acotado(root: HTMLElement): Document {
  const selector = (s: string) => s.replace(/#root\b/g, ":scope");
  return new Proxy(document, {
    get(target, key) {
      if (key === "getElementById") return (id: string) => (id === "root" ? root : root.querySelector(`#${CSS.escape(id)}`));
      if (key === "querySelector") return (s: string) => (selector(s).trim() === ":scope" ? root : root.querySelector(selector(s)));
      if (key === "querySelectorAll") return (s: string) => root.querySelectorAll(selector(s));
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

export function BloqueExterno(props: BloqueExternoProps & { def: BloqueExternoDef }) {
  const { time } = useTicker();
  const width = props.width ?? 1080;
  const height = props.height ?? 1920;
  const timelines: Record<string, Timeline> = {};
  let caja!: HTMLDivElement;
  let tl: Timeline | undefined;
  let disposed = false;

  const seek = (t: number) => {
    tl ??= timelines[props.def.name];
    tl?.seek(Math.max(0.0001, t - props.start), false);
  };

  onMount(() => {
    void document.fonts.ready.then(() => {
      if (disposed) return;
      const style = document.createElement("style");
      style.textContent = props.def.css;
      caja.append(style);
      const holder = document.createElement("div");
      holder.innerHTML = props.def.markup;
      caja.append(...holder.childNodes);
      const root = caja.querySelector<HTMLElement>(`[data-hf-root="${props.def.name}"]`)!;
      const doc = acotado(root);
      const vars = props.vars ?? {};
      const win = new Proxy(window, {
        get(target, key) {
          if (key === "__hyperframes") return { getVariables: () => vars };
          if (key === "__timelines") return timelines;
          if (key === "gsap") return gsap;
          if (key === "CustomEase") return CustomEase;
          if (key === "SplitText") return SplitText;
          if (key === "document") return doc;
          const value = Reflect.get(target, key, target);
          return typeof value === "function" && !/^[A-Z]/.test(String(key)) ? value.bind(target) : value;
        },
        set(target, key, value) {
          if (key === "__timelines") { if (value !== timelines) Object.assign(timelines, value); return true; }
          return Reflect.set(target, key, value, target);
        },
      });
      try {
        // Los plugins llegan como nombres sueltos, igual que con los <script> de GSAP de la página original.
        new Function("window", "document", "gsap", "self", "globalThis", "CustomEase", "SplitText", props.def.script)(win, doc, gsap, win, win, CustomEase, SplitText);
      } catch (error) {
        console.error(`[bloque ${props.def.name}]`, error);
      }
      seek(time());
    });
  });

  createEffect(() => seek(time()));

  onCleanup(() => {
    disposed = true;
    tl?.kill();
    tl = undefined;
  });

  return (
    <>
      {props.def.fonts.map((family) => <Fuentes family={family} weights={[400, 500, 600, 700]} end={props.end} />)}
      <html id={props.id} x={props.x ?? 0} y={props.y ?? 0} width={width} height={height} start={props.start} end={props.end}>
        <div ref={caja} style={`position:relative;width:${width}px;height:${height}px;overflow:hidden;`} />
      </html>
    </>
  );
}
