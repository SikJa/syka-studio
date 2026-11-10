/*
 * Derivado de `lt-mask-reveal` de HyperFrames (heygen-com/hyperframes, commit
 * ad6f7858f649f44e16f21128a88992ea3c01dd74, registry/blocks/lt-mask-reveal),
 * Apache-2.0. Modificado para Syka Studio el 2026-11-09: componente Solid con
 * props en lugar de variables y registro global, reloj de Syka, recorrido
 * medido sobre el nombre real, sin CDN y con curvas de marca.
 *
 * Una barra de acento cruza el nombre y lo va revelando; el rol sube después.
 */

import { EASE, useGsap } from "../motion/motion";

export default function LowerThirdBarrido(props: {
  id: string;
  start: number;
  end: number;
  nombre: string;
  rol: string;
  width?: number;
  height?: number;
  left?: number;
  bottom?: number;
  fuente?: string;
  color?: string;
  colorRol?: string;
  acento?: string;
}) {
  let nombre!: HTMLDivElement;
  let barra!: HTMLDivElement;
  let rol!: HTMLDivElement;
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;

  useGsap((tl) => {
    const salida = props.end - props.start - 0.55;
    tl.set(nombre, { clipPath: "inset(0 100% 0 0)" }, 0)
      .set(barra, { x: 0, opacity: 0 }, 0)
      .to(barra, { opacity: 1, duration: 0.12, ease: "none" }, 0.1)
      .to(barra, { x: nombre.offsetWidth, duration: 0.55, ease: "power2.inOut" }, 0.12)
      .to(nombre, { clipPath: "inset(0 0% 0 0)", duration: 0.5, ease: "power2.inOut" }, 0.16)
      .to(barra, { opacity: 0, duration: 0.15, ease: "none" }, 0.6)
      .from(rol, { y: 14, opacity: 0, duration: 0.5, ease: EASE.entrance }, 0.55)
      .to(rol, { opacity: 0, duration: 0.3, ease: EASE.exit }, salida)
      .to(nombre, { clipPath: "inset(0 0 0 100%)", duration: 0.4, ease: EASE.exit }, salida + 0.05);
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`position:relative;width:${width}px;height:${height}px;font-family:${props.fuente ?? "Geologica"};`}>
        <div style={`position:absolute;left:${props.left ?? 128}px;bottom:${props.bottom ?? 120}px;display:flex;flex-direction:column;align-items:flex-start;gap:14px;`}>
          <div style="position:relative;overflow:hidden;padding:2px 0;">
            <div ref={nombre} style={`font-size:72px;font-weight:600;line-height:1;letter-spacing:-0.02em;white-space:nowrap;color:${props.color ?? "#F8F8F8"};`}>{props.nombre}</div>
            <div ref={barra} style={`position:absolute;top:0;bottom:0;left:0;width:8px;background:${props.acento ?? "hsl(207 100% 50%)"};`} />
          </div>
          <div ref={rol} style={`font-size:30px;font-weight:400;white-space:nowrap;color:${props.colorRol ?? "#A4A4A4"};`}>{props.rol}</div>
        </div>
      </div>
    </html>
  );
}
