/* Una frase centrada que sube por palabras desde una máscara y sale hacia arriba. */

import { EASE, useGsap, words } from "../motion/motion";

export default function FraseMascara(props: {
  id: string;
  start: number;
  end: number;
  frase: string;
  width?: number;
  height?: number;
  fuente?: string;
  tamano?: number;
  color?: string;
}) {
  let frase!: HTMLDivElement;
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;

  useGsap((tl) => {
    const partes = words(frase);
    tl.from(partes, { yPercent: 105, duration: 0.55, ease: EASE.entrance, stagger: 0.09 }, 0.05)
      .to(partes, { yPercent: -105, duration: 0.2, ease: EASE.exit, stagger: 0.03 }, props.end - props.start - 0.26);
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;font-family:${props.fuente ?? "Geologica"};color:${props.color ?? "#F8F8F8"};`}>
        <div style="overflow:hidden;padding:0 12px 16px;">
          <div ref={frase} style={`font-size:${props.tamano ?? 168}px;font-weight:600;line-height:1.05;letter-spacing:-0.035em;text-align:center;`}>{props.frase}</div>
        </div>
      </div>
    </html>
  );
}
