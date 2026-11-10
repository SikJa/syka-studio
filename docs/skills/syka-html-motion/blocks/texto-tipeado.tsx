/* Una frase que se tipea letra por letra con un cursor de acento que parpadea. */

import { chars, useGsap } from "../motion/motion";

export default function TextoTipeado(props: {
  id: string;
  start: number;
  end: number;
  frase: string;
  width?: number;
  height?: number;
  fuente?: string;
  tamano?: number;
  color?: string;
  acento?: string;
  segundosPorLetra?: number;
}) {
  let frase!: HTMLDivElement;
  let cursor!: HTMLDivElement;
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;
  const tamano = props.tamano ?? 168;

  useGsap((tl) => {
    const letras = chars(frase);
    const paso = props.segundosPorLetra ?? 0.045;
    tl.set(letras, { opacity: 0 }, 0);
    letras.forEach((letra, i) => {
      tl.set(letra, { opacity: 1 }, 0.15 + i * paso);
      tl.set(cursor, { x: letra.offsetLeft + letra.offsetWidth + 6 }, 0.15 + i * paso);
    });
    // Parpadeo atado al playhead, no a una animación que corra sola.
    for (let t = 0.15 + letras.length * paso + 0.25; t < props.end - props.start; t += 0.5) {
      tl.set(cursor, { opacity: 0 }, t).set(cursor, { opacity: 1 }, t + 0.25);
    }
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;font-family:${props.fuente ?? "Geologica"};color:${props.color ?? "#F8F8F8"};`}>
        <div style="position:relative;">
          <div ref={frase} style={`font-size:${tamano}px;font-weight:600;line-height:1.05;letter-spacing:-0.035em;`}>{props.frase}</div>
          <div ref={cursor} style={`position:absolute;left:0;top:${tamano * 0.13}px;width:${tamano * 0.08}px;height:${tamano * 0.9}px;border-radius:3px;background:${props.acento ?? "hsl(207 100% 50%)"};`} />
        </div>
      </div>
    </html>
  );
}
