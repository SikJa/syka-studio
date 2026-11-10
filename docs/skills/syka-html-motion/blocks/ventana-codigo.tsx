/*
 * Una ventana de código que se tipea línea por línea. La fuente es
 * monoespaciada, así que revelar con clip-path en pasos es exactamente una
 * letra por paso, sin partir el texto en nodos.
 */

import { For } from "solid-js";
import { EASE, useGsap } from "../motion/motion";

export default function VentanaCodigo(props: {
  id: string;
  start: number;
  end: number;
  archivo: string;
  lineas: string[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  tamano?: number;
  segundosPorLetra?: number;
}) {
  let ventana!: HTMLDivElement;
  const filas: HTMLDivElement[] = [];
  const width = props.width ?? 1200;
  const height = props.height ?? 680;
  const paso = props.segundosPorLetra ?? 0.022;

  useGsap((tl) => {
    tl.fromTo(ventana, { clipPath: "inset(6% 6% 6% 6% round 24px)", y: 40 }, { clipPath: "inset(0% 0% 0% 0% round 24px)", y: 0, duration: 0.5, ease: EASE.entrance }, 0);
    let t = 0.4;
    filas.forEach((fila) => {
      const n = Math.max(1, fila.textContent!.length);
      tl.fromTo(fila, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: n * paso, ease: `steps(${n})` }, t);
      t += n * paso + 0.04;
    });
    tl.to(ventana, { clipPath: "inset(50% 0% 50% 0% round 24px)", duration: 0.25, ease: EASE.exit }, props.end - props.start - 0.25);
  }, { offset: props.start });

  return (
    <html id={props.id} x={props.x ?? 360} y={props.y ?? 200} width={width} height={height + 60} start={props.start} end={props.end}>
      <div ref={ventana} style={`position:relative;box-sizing:border-box;width:${width}px;height:${height}px;padding:36px 44px;border-radius:24px;background:#161616;`}>
        <div style="font:500 22px Geologica;color:#A4A4A4;margin-bottom:32px;">{props.archivo}</div>
        <div style={`font:400 ${props.tamano ?? 40}px/1.7 'Cascadia Mono', Consolas, monospace;color:#F8F8F8;`}>
          <For each={props.lineas}>
            {(linea, i) => <div ref={(el) => (filas[i()] = el)} style="white-space:pre;width:max-content;min-height:1.7em;">{linea}</div>}
          </For>
        </div>
      </div>
    </html>
  );
}
