/*
 * Bloque de ejemplo: título que entra letra por letra, bajada y salida.
 * Muestra el patrón completo de un bloque: una caja <html> con su start/end,
 * refs a los nodos, useGsap con `offset: props.start`, curvas de marca,
 * clearProps antes de un fundido y salida dentro de la duración del bloque.
 */

import { chars, EASE, useGsap } from "../motion/motion";

export default function Titulo(props: {
  id: string;
  start: number;
  end: number;
  titulo: string;
  bajada: string;
  fuente?: string;
}) {
  let titulo!: HTMLDivElement;
  let bajada!: HTMLDivElement;
  const fuente = props.fuente ?? "Geologica";

  useGsap((tl) => {
    const largo = props.end - props.start;
    tl.from(chars(titulo), {
      yPercent: 110,
      duration: 0.5,
      ease: EASE.entrance,
      stagger: 0.03,
      // Sin esto las letras conservan su transform y el título entero
      // desaparece mientras la salida funde al padre.
      clearProps: "transform",
    }, 0.05)
      .from(bajada, { y: 24, opacity: 0, duration: 0.4, ease: EASE.entrance }, 0.35)
      .to([titulo, bajada], { opacity: 0, duration: 0.2, ease: EASE.exit }, largo - 0.2);
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={1920} height={1080} start={props.start} end={props.end}>
      <div style={`position:relative;width:1920px;height:1080px;font-family:${fuente};color:#F8F8F8;`}>
        <div style="position:absolute;left:128px;bottom:200px;">
          <div style="overflow:hidden;padding-bottom:8px;">
            <div ref={titulo} style="font-size:144px;font-weight:600;line-height:1;letter-spacing:-5px;">
              {props.titulo}
            </div>
          </div>
          <div ref={bajada} style="margin-top:24px;font-size:48px;font-weight:400;color:#A4A4A4;">
            {props.bajada}
          </div>
        </div>
      </div>
    </html>
  );
}
