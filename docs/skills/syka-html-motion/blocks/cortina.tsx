/*
 * Transición: barras verticales que tapan el cuadro y lo destapan. Poner
 * `start` de modo que la mitad caiga justo en el corte entre las dos tomas.
 * El fondo es transparente salvo las barras, así que va encima de todo.
 */

import { For } from "solid-js";
import { EASE, useGsap } from "../motion/motion";

export default function Cortina(props: {
  id: string;
  start: number;
  end: number;
  barras?: number;
  color?: string;
  width?: number;
  height?: number;
}) {
  const nodos: HTMLDivElement[] = [];
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;
  const n = props.barras ?? 8;

  useGsap((tl) => {
    const largo = props.end - props.start;
    const escalon = (largo * 0.25) / n;
    const tramo = largo / 2 - escalon * (n - 1);
    tl.set(nodos, { scaleY: 0, transformOrigin: "50% 100%" }, 0)
      .to(nodos, { scaleY: 1, duration: tramo, ease: EASE.travel, stagger: escalon }, 0)
      .set(nodos, { transformOrigin: "50% 0%" }, largo / 2)
      .to(nodos, { scaleY: 0, duration: tramo, ease: EASE.travel, stagger: escalon }, largo / 2);
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`position:relative;width:${width}px;height:${height}px;`}>
        <For each={Array.from({ length: n })}>
          {(_, i) => <div ref={(el) => (nodos[i()] = el)} style={`position:absolute;left:${Math.floor((i() * width) / n)}px;top:0;width:${Math.ceil(width / n) + 1}px;height:100%;background:${props.color ?? "#161616"};`} />}
        </For>
      </div>
    </html>
  );
}
