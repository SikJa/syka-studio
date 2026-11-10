/*
 * Derivado de `animated-bar-chart` de HyperFrames (heygen-com/hyperframes,
 * commit ad6f7858f649f44e16f21128a88992ea3c01dd74,
 * registry/components/animated-bar-chart), Apache-2.0. Modificado para Syka
 * Studio el 2026-11-09: componente Solid con datos por props, reloj de Syka,
 * barras escalonadas, tema oscuro de marca y sin la curva superior.
 *
 * Una tarjeta con título, cifra destacada y barras que crecen.
 */

import { For } from "solid-js";
import { EASE, useGsap } from "../motion/motion";

export default function GraficoBarras(props: {
  id: string;
  start: number;
  end: number;
  titulo: string;
  cifra: string;
  valores: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fuente?: string;
  acento?: string;
}) {
  let tarjeta!: HTMLDivElement;
  let cabecera!: HTMLDivElement;
  const barras: HTMLDivElement[] = [];
  const width = props.width ?? 900;
  const height = props.height ?? 520;
  const maximo = () => Math.max(...props.valores, 1);

  useGsap((tl) => {
    const salida = props.end - props.start - 0.25;
    tl.fromTo(tarjeta, { clipPath: "inset(10% 10% 10% 10% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 0.5, ease: EASE.entrance }, 0)
      .from(cabecera, { y: 20, opacity: 0, duration: 0.4, ease: EASE.entrance }, 0.2)
      .from(barras, { height: 0, duration: 0.7, ease: EASE.settle, stagger: 0.06 }, 0.35)
      .to(tarjeta, { clipPath: "inset(50% 0% 50% 0% round 28px)", duration: 0.25, ease: EASE.exit }, salida);
  }, { offset: props.start });

  return (
    <html id={props.id} x={props.x ?? 510} y={props.y ?? 280} width={width} height={height} start={props.start} end={props.end}>
      <div ref={tarjeta} style={`box-sizing:border-box;width:${width}px;height:${height}px;padding:40px;border-radius:28px;background:#161616;display:flex;flex-direction:column;gap:32px;font-family:${props.fuente ?? "Geologica"};color:#F8F8F8;`}>
        <div ref={cabecera} style="display:flex;justify-content:space-between;align-items:flex-end;">
          <div style="font-size:38px;font-weight:500;letter-spacing:-0.02em;">{props.titulo}</div>
          <div style="font-size:72px;font-weight:600;line-height:1;letter-spacing:-0.04em;">{props.cifra}</div>
        </div>
        <div style="flex:1;display:flex;align-items:flex-end;gap:14px;">
          <For each={props.valores}>
            {(valor, i) => (
              <div ref={(el) => (barras[i()] = el)} style={`flex:1;height:${(valor / maximo()) * 100}%;border-radius:12px 12px 4px 4px;background:${i() === props.valores.length - 1 ? (props.acento ?? "hsl(207 100% 50%)") : "#3b3b3b"};`} />
            )}
          </For>
        </div>
      </div>
    </html>
  );
}
