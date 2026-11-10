/*
 * Título que sube letra por letra desde una máscara, con bajada y salida.
 * Las letras limpian su transform al llegar para que la salida pueda fundir
 * al padre sin que el título desaparezca.
 */

import { chars, EASE, useGsap } from "../motion/motion";

export default function TituloLetras(props: {
  id: string;
  start: number;
  end: number;
  titulo: string;
  bajada?: string;
  width?: number;
  height?: number;
  fuente?: string;
  tamano?: number;
  color?: string;
  colorBajada?: string;
}) {
  let titulo!: HTMLDivElement;
  let bajada!: HTMLDivElement;
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;

  useGsap((tl) => {
    tl.from(chars(titulo), { yPercent: 110, duration: 0.5, ease: EASE.entrance, stagger: 0.03, clearProps: "transform" }, 0.05)
      .from(bajada, { y: 24, opacity: 0, duration: 0.4, ease: EASE.entrance }, 0.35)
      .to([titulo, bajada], { opacity: 0, duration: 0.2, ease: EASE.exit }, props.end - props.start - 0.2);
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`position:relative;width:${width}px;height:${height}px;font-family:${props.fuente ?? "Geologica"};color:${props.color ?? "#F8F8F8"};`}>
        <div style="position:absolute;left:128px;bottom:200px;">
          <div style="overflow:hidden;padding-bottom:8px;">
            <div ref={titulo} style={`font-size:${props.tamano ?? 144}px;font-weight:600;line-height:1;letter-spacing:-0.03em;`}>{props.titulo}</div>
          </div>
          <div ref={bajada} style={`margin-top:24px;font-size:48px;font-weight:400;color:${props.colorBajada ?? "#A4A4A4"};`}>{props.bajada}</div>
        </div>
      </div>
    </html>
  );
}
