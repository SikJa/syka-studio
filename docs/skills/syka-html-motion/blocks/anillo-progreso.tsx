/*
 * Derivado de `conic-progress-ring` de HyperFrames (heygen-com/hyperframes,
 * commit ad6f7858f649f44e16f21128a88992ea3c01dd74,
 * registry/components/conic-progress-ring), Apache-2.0. Modificado para Syka
 * Studio el 2026-11-09: componente Solid con props, reloj de Syka, el
 * degradado se escribe directo en lugar de una propiedad CSS registrada.
 *
 * Un anillo que se llena hasta `progreso` mientras la cifra cuenta.
 */

import { EASE, useGsap } from "../motion/motion";

export default function AnilloProgreso(props: {
  id: string;
  start: number;
  end: number;
  progreso: number;
  etiqueta?: string;
  x?: number;
  y?: number;
  size?: number;
  grosor?: number;
  fuente?: string;
  color?: string;
  acento?: string;
  fondo?: string;
}) {
  let aro!: HTMLDivElement;
  let cifra!: HTMLSpanElement;
  let caja!: HTMLDivElement;
  const size = props.size ?? 520;
  const grosor = props.grosor ?? 12;
  const acento = props.acento ?? "hsl(207 100% 50%)";
  const fondo = props.fondo ?? "rgba(248,248,248,0.10)";

  const pintar = (p: number) => {
    aro.style.background = `conic-gradient(from 0deg, ${acento} 0 ${p}%, ${fondo} ${p}% 100%)`;
    cifra.textContent = String(Math.round(p));
  };

  useGsap((tl) => {
    const valor = { p: 0 };
    pintar(0);
    tl.to(valor, { p: props.progreso, duration: 1.4, ease: "power2.out", onUpdate: () => pintar(valor.p) }, 0.05)
      .to(caja, { opacity: 0, duration: 0.3, ease: EASE.exit }, props.end - props.start - 0.3);
  }, { offset: props.start });

  const mascara = `radial-gradient(farthest-side, transparent calc(100% - ${grosor}%), #000 calc(100% - ${grosor}% + 1px))`;

  return (
    <html id={props.id} x={props.x ?? 700} y={props.y ?? 280} width={size} height={size} start={props.start} end={props.end}>
      <div ref={caja} style={`position:relative;width:${size}px;height:${size}px;font-family:${props.fuente ?? "Geologica"};color:${props.color ?? "#F8F8F8"};`}>
        <div ref={aro} style={`position:absolute;inset:0;border-radius:50%;-webkit-mask:${mascara};mask:${mascara};`} />
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
          <div style={`font-size:${size * 0.3}px;font-weight:600;line-height:1;letter-spacing:-0.04em;font-variant-numeric:tabular-nums;`}><span ref={cifra}>0</span>%</div>
          <div style={`margin-top:12px;font-size:${size * 0.065}px;font-weight:400;color:#A4A4A4;`}>{props.etiqueta}</div>
        </div>
      </div>
    </html>
  );
}
