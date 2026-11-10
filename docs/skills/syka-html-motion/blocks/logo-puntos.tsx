/*
 * Un logo hecho de puntos: cada punto llega desde afuera y se ordena del
 * centro al borde, con aleatorio de semilla fija. `puntos` son círculos en un
 * viewBox de `lado`; `datos/orbe-syka.ts` trae el orbe de Syka. La caja lleva
 * margen de sobra porque lo que sale de sus bordes se recorta.
 */

import { For } from "solid-js";
import { EASE, seeded, useGsap } from "../motion/motion";

export type Punto = [cx: number, cy: number, r: number, gris: number, alfa: number];

export default function LogoPuntos(props: {
  id: string;
  start: number;
  end: number;
  puntos: Punto[];
  lado?: number;
  semilla?: number;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
}) {
  let svg!: SVGSVGElement;
  const lado = props.lado ?? 64;
  const size = props.size ?? 620;
  const margen = 300;

  useGsap((tl) => {
    const random = seeded(props.semilla ?? 7);
    const centro = lado / 2;
    Array.from(svg.querySelectorAll("circle")).forEach((punto, i) => {
      const [cx, cy] = props.puntos[i]!;
      const dx = cx - centro;
      const dy = cy - centro;
      const angulo = Math.atan2(dy, dx) + (random() - 0.5) * 0.9;
      const alcance = lado * (0.45 + random() * 0.6);
      tl.from(punto, { x: Math.cos(angulo) * alcance, y: Math.sin(angulo) * alcance, opacity: 0, duration: 0.9 + random() * 0.3, ease: EASE.settle }, 0.05 + (Math.hypot(dx, dy) / centro) * 0.55 + random() * 0.12);
    });
  }, { offset: props.start });

  return (
    <html id={props.id} x={(props.x ?? 650) - margen} y={(props.y ?? 230) - margen} width={size + margen * 2} height={size + margen * 2} start={props.start} end={props.end}>
      <div style={`position:relative;width:${size + margen * 2}px;height:${size + margen * 2}px;`}>
        <svg ref={svg} width={size} height={size} viewBox={`0 0 ${lado} ${lado}`} style={`position:absolute;left:${margen}px;top:${margen}px;overflow:visible;display:block;`}>
          <For each={props.puntos}>
            {([cx, cy, r, gris, alfa]) => <circle cx={cx} cy={cy} r={r * 1.15} fill={props.color ?? "#F8F8F8"} fill-opacity={Math.min(1, alfa * (gris / 160))} />}
          </For>
        </svg>
      </div>
    </html>
  );
}
