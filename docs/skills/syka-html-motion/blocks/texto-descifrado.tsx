/*
 * Derivado de `scramble-reveal` de HyperFrames (heygen-com/hyperframes, commit
 * ad6f7858f649f44e16f21128a88992ea3c01dd74, registry/components/scramble-reveal),
 * Apache-2.0. Modificado para Syka Studio el 2026-11-09: componente Solid con
 * props, reloj de Syka, una sola tween recorre la tabla de pasos en lugar de
 * un set por cuadro, sin CDN.
 *
 * Caracteres al azar (con semilla fija) que se fijan de izquierda a derecha.
 */

import { EASE, useGsap } from "../motion/motion";

const GLIFOS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+?";
const PASOS_POR_SEGUNDO = 30;

function tabla(texto: string, duracion: number): string[] {
  const letras = Array.from(texto);
  const ultimo = Math.max(1, Math.round(duracion * PASOS_POR_SEGUNDO));
  const primero = Math.min(ultimo, Math.max(1, Math.round(0.2 * PASOS_POR_SEGUNDO)));
  const fija = letras.map((c, i) => (/\s/.test(c) ? 0 : Math.round(primero + (letras.length <= 1 ? 1 : i / (letras.length - 1)) * (ultimo - primero))));
  let estado = 0x27c0ffee;
  const filas: string[] = [];
  for (let paso = 0; paso <= ultimo; paso++) {
    filas.push(letras.map((c, i) => {
      if (/\s/.test(c) || paso >= fija[i]!) return c;
      estado = (Math.imul(1664525, estado) + 1013904223) >>> 0;
      const g = GLIFOS.charAt(estado % GLIFOS.length);
      return g === c ? GLIFOS.charAt(((estado % GLIFOS.length) + 1) % GLIFOS.length) : g;
    }).join(""));
  }
  return filas;
}

export default function TextoDescifrado(props: {
  id: string;
  start: number;
  end: number;
  texto: string;
  duracionRevelado?: number;
  width?: number;
  height?: number;
  fuente?: string;
  tamano?: number;
  color?: string;
}) {
  let caja!: HTMLDivElement;
  let texto!: HTMLDivElement;
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;
  const revelado = props.duracionRevelado ?? 1.5;
  const filas = tabla(props.texto, revelado);

  useGsap((tl) => {
    const paso = { i: 0 };
    texto.textContent = filas[0]!;
    tl.from(caja, { x: -60, opacity: 0, duration: 0.42, ease: EASE.entrance }, 0)
      .to(paso, {
        i: filas.length - 1,
        duration: revelado,
        ease: "none",
        onUpdate: () => {
          texto.textContent = filas[Math.round(paso.i)]!;
        },
      }, 0)
      .to(caja, { opacity: 0, duration: 0.2, ease: EASE.exit }, props.end - props.start - 0.2);
  }, { offset: props.start });

  return (
    <html id={props.id} x={0} y={0} width={width} height={height} start={props.start} end={props.end}>
      <div style={`width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;`}>
        <div ref={caja} style={`font-family:${props.fuente ?? "'Cascadia Mono', Consolas, monospace"};font-size:${props.tamano ?? 128}px;font-weight:700;letter-spacing:0.02em;white-space:pre;color:${props.color ?? "#F8F8F8"};`}>
          <div ref={texto}>{props.texto}</div>
        </div>
      </div>
    </html>
  );
}
