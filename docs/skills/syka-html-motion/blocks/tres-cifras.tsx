/* Tres cifras en fila que cuentan desde cero, con etiqueta y línea superior. */

import { For } from "solid-js";
import { EASE, useGsap } from "../motion/motion";

export default function TresCifras(props: {
  id: string;
  start: number;
  end: number;
  titulo?: string;
  cifras: { valor: number; etiqueta: string }[];
  width?: number;
  height?: number;
  fuente?: string;
}) {
  let titulo!: HTMLDivElement;
  const numeros: HTMLDivElement[] = [];
  const etiquetas: HTMLDivElement[] = [];
  const lineas: HTMLDivElement[] = [];
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;
  const miles = new Intl.NumberFormat("es-AR");
  const ancho = 500;

  useGsap((tl) => {
    tl.from(titulo, { y: 24, opacity: 0, duration: 0.4, ease: EASE.entrance }, 0.05);
    props.cifras.forEach((cifra, i) => {
      const t = 0.25 + i * 0.12;
      const contador = { v: 0 };
      tl.fromTo(lineas[i]!, { width: 0 }, { width: ancho, duration: 0.6, ease: EASE.settle }, t)
        .from(numeros[i]!, { y: 60, opacity: 0, duration: 0.45, ease: EASE.entrance }, t)
        .to(contador, { v: cifra.valor, duration: 1.3, ease: "power3.out", onUpdate: () => { numeros[i]!.textContent = miles.format(Math.round(contador.v)); } }, t)
        .from(etiquetas[i]!, { y: 16, opacity: 0, duration: 0.4, ease: EASE.entrance }, t + 0.1);
    });
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`width:${width}px;height:${height}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:48px;font-family:${props.fuente ?? "Geologica"};color:#F8F8F8;`}>
        <div style={`width:${ancho * props.cifras.length + 80 * (props.cifras.length - 1)}px;`}>
          <div ref={titulo} style="font-size:30px;font-weight:500;color:#A4A4A4;">{props.titulo}</div>
        </div>
        <div style="display:flex;gap:80px;">
          <For each={props.cifras}>
            {(cifra, i) => (
              <div style={`width:${ancho}px;`}>
                <div ref={(el) => (lineas[i()] = el)} style={`height:2px;width:${ancho}px;background:rgba(248,248,248,0.10);margin-bottom:40px;`} />
                <div ref={(el) => (numeros[i()] = el)} style="font-size:156px;font-weight:600;line-height:1;letter-spacing:-5px;font-variant-numeric:tabular-nums;">{miles.format(cifra.valor)}</div>
                <div ref={(el) => (etiquetas[i()] = el)} style="margin-top:24px;font-size:34px;font-weight:400;color:#A4A4A4;">{cifra.etiqueta}</div>
              </div>
            )}
          </For>
        </div>
      </div>
    </html>
  );
}
