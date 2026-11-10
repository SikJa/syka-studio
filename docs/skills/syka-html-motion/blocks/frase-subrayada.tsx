/*
 * Una frase que entra por palabras y subraya su última palabra con el acento.
 * El subrayado se mide sobre la palabra real; `sinPuntoFinal` lo acorta si la
 * frase termina en punto.
 */

import { EASE, useGsap, words } from "../motion/motion";

export default function FraseSubrayada(props: {
  id: string;
  start: number;
  end: number;
  frase: string;
  sinPuntoFinal?: boolean;
  width?: number;
  height?: number;
  fuente?: string;
  tamano?: number;
  color?: string;
  acento?: string;
}) {
  let frase!: HTMLDivElement;
  let subrayado!: HTMLDivElement;
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;

  useGsap((tl) => {
    const partes = words(frase);
    const ultima = partes[partes.length - 1]!;
    const letras = ultima.textContent!.length;
    const ancho = ultima.offsetWidth * (props.sinPuntoFinal ? (letras - 1) / letras : 1);
    tl.set(subrayado, { left: ultima.offsetLeft + 4 }, 0)
      .from(partes, { y: 70, opacity: 0, duration: 0.45, ease: EASE.entrance, stagger: 0.1, clearProps: "transform,opacity" }, 0.05)
      .fromTo(subrayado, { width: 0 }, { width: ancho, duration: 0.5, ease: EASE.settle }, 0.6);
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;font-family:${props.fuente ?? "Geologica"};color:${props.color ?? "#F8F8F8"};`}>
        <div style="position:relative;">
          <div ref={frase} style={`font-size:${props.tamano ?? 168}px;font-weight:600;line-height:1.05;letter-spacing:-0.035em;`}>{props.frase}</div>
          <div ref={subrayado} style={`position:absolute;left:0;bottom:-14px;height:14px;width:0;border-radius:7px;background:${props.acento ?? "hsl(207 100% 50%)"};`} />
        </div>
      </div>
    </html>
  );
}
