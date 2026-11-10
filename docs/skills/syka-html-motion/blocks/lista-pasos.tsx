/* Una lista numerada que entra escalonada, con el paso activo resaltado. */

import { For } from "solid-js";
import { EASE, useGsap } from "../motion/motion";

export default function ListaPasos(props: {
  id: string;
  start: number;
  end: number;
  titulo?: string;
  pasos: string[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fuente?: string;
  acento?: string;
}) {
  let titulo!: HTMLDivElement;
  const filas: HTMLDivElement[] = [];
  const numeros: HTMLDivElement[] = [];
  const acento = props.acento ?? "hsl(207 100% 50%)";

  useGsap((tl) => {
    const intervalo = 0.45;
    tl.from(titulo, { y: 24, opacity: 0, duration: 0.4, ease: EASE.entrance }, 0.05);
    filas.forEach((fila, i) => {
      const t = 0.3 + i * intervalo;
      tl.from(fila, { x: -50, opacity: 0, duration: 0.4, ease: EASE.entrance }, t)
        .fromTo(numeros[i]!, { backgroundColor: "#222222" }, { backgroundColor: acento, duration: 0.2, ease: "none" }, t + 0.1);
      if (i < filas.length - 1) tl.to(numeros[i]!, { backgroundColor: "#222222", duration: 0.2, ease: "none" }, t + intervalo + 0.1);
    });
    tl.to([titulo, ...filas], { opacity: 0, duration: 0.2, ease: EASE.exit }, props.end - props.start - 0.2);
  }, { offset: props.start });

  return (
    <html id={props.id} x={props.x ?? 128} y={props.y ?? 200} width={props.width ?? 1100} height={props.height ?? 700} start={props.start} end={props.end}>
      <div style={`display:flex;flex-direction:column;gap:28px;padding-left:60px;font-family:${props.fuente ?? "Geologica"};color:#F8F8F8;`}>
        <div ref={titulo} style="font-size:60px;font-weight:600;letter-spacing:-0.02em;margin-bottom:16px;">{props.titulo}</div>
        <For each={props.pasos}>
          {(paso, i) => (
            <div ref={(el) => (filas[i()] = el)} style="display:flex;align-items:center;gap:28px;font-size:52px;font-weight:500;">
              <div ref={(el) => (numeros[i()] = el)} style="width:80px;height:80px;flex:none;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:600;">{String(i() + 1).padStart(2, "0")}</div>
              {paso}
            </div>
          )}
        </For>
      </div>
    </html>
  );
}
