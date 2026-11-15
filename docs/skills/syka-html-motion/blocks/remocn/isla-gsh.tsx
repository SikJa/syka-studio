/*
 * Isla de remocn con fondo gsh (el degradado WebGL de remocn) dibujado en nativo.
 *
 * IslaReact pone el componente en una caja <html>, donde un <canvas> no sobrevive. Acá se suma, debajo de esa caja,
 * un <surface> del mismo tamaño. El GshGround del componente (./isla/gsh.ts) no dibuja: avisa qué fondo va, en qué
 * tiempo, dónde y con qué opacidad, y este anfitrión lo dibuja en el <surface> con el motor de remocn
 * (./isla/gsh-motor.remocn.js, el mismo GLSL). El resto del componente se ve encima, desde la caja <html>.
 *
 * El dibujo pasa adentro del cuadro que la isla dibuja con el playhead (flushSync), así que el <surface> ya tiene el
 * cuadro cuando el motor de Syka lo muestrea: preview, scrub, captura y export ven lo mismo para el mismo tiempo.
 *
 * Un solo contexto WebGL para todas las islas de la página (los navegadores limitan cuántos hay vivos): cada fondo
 * se dibuja en ese lienzo y se copia al <surface> de su isla.
 */

import type { SceneNode } from "@diffusionstudio/jsx";
import { createElement, type ReactNode } from "react";
import { IslaReact, MuestraTransicion, SecuenciaReact, type DefRemocn, type IslaProps, type SecuenciaProps } from "./isla-react";
import { RaizGsh, type AnfitrionGsh, type CapaFondo } from "./isla/gsh";
import { createWebGLRenderer, getWebGL2 } from "./isla/gsh-motor.remocn.js";

type Renderer = { renderFrame(frame: { timeSeconds: number; frameIndex: number; frameRate: number }): void; destroy(): void };

/** El lienzo WebGL compartido y un renderer por juego de parámetros. */
const motor = (() => {
  let canvas: HTMLCanvasElement | undefined;
  let gl: WebGL2RenderingContext | null = null;
  const renderers = new Map<string, Renderer>();
  return {
    dibujar(capa: CapaFondo): HTMLCanvasElement | null {
      if (!canvas) {
        canvas = document.createElement("canvas");
        gl = getWebGL2(canvas, { preserveDrawingBuffer: true });
        if (!gl) console.warn("[isla gsh] sin WebGL2: el fondo queda liso");
      }
      if (!gl || gl.isContextLost()) return null;
      let renderer = renderers.get(capa.clave);
      if (!renderer) {
        if (renderers.size > 32) {
          for (const viejo of renderers.values()) viejo.destroy();
          renderers.clear();
        }
        renderer = createWebGLRenderer({ canvas, gl, params: JSON.parse(capa.clave) }) as Renderer;
        renderers.set(capa.clave, renderer);
      }
      canvas.width = capa.pw;
      canvas.height = capa.ph;
      renderer.renderFrame({ timeSeconds: capa.t, frameIndex: Math.round(capa.t * capa.fps), frameRate: capa.fps });
      return canvas;
    },
  };
})();

type Caja = { id: string; start: number; end: number; x?: number; y?: number; width?: number; height?: number };

/** El <surface> debajo de la caja y el `envolver` que le da a la isla quién dibuje sus fondos. */
function capaGsh(props: Caja) {
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;
  const capas = new Map<string, CapaFondo>();
  let surface: SceneNode | undefined;

  const pintar = () => {
    const lienzo = surface?.element;
    const ctx = lienzo?.getContext("2d");
    if (!lienzo || !ctx) return;
    const W = lienzo.width;
    const H = lienzo.height;
    const caja = (r: CapaFondo["rect"]) => [r.x * W, r.y * H, r.w * W, r.h * H] as const;
    ctx.clearRect(0, 0, W, H);
    // Varios fondos (una transición entre dos escenas con fondo) se apilan en el orden del documento.
    const orden = [...capas.values()].filter((c) => c.el.isConnected).sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    for (const capa of orden) {
      ctx.globalAlpha = 1;
      for (const { rect, color } of capa.bajo) {
        ctx.fillStyle = color;
        ctx.fillRect(...caja(rect));
      }
      ctx.globalAlpha = capa.alpha;
      ctx.fillStyle = String(capa.params.background ?? "transparent");
      ctx.fillRect(...caja(capa.rect));
      const fuente = motor.dibujar(capa);
      if (fuente) ctx.drawImage(fuente, ...caja(capa.rect));
    }
    ctx.globalAlpha = 1;
  };

  const anfitrion: AnfitrionGsh = {
    poner(id, capa) {
      capas.set(id, capa);
      pintar();
    },
    quitar(id) {
      if (capas.delete(id)) pintar();
    },
  };

  return {
    envolver: (contenido: ReactNode) => createElement(RaizGsh, { anfitrion }, contenido),
    surface: <surface id={`${props.id}-gsh`} x={props.x ?? 0} y={props.y ?? 0} width={width} height={height} start={props.start} end={props.end} ref={surface} />,
  };
}

/** Un componente (o una transición de muestra) de remocn con fondo gsh, con el degradado nativo debajo de la caja. */
export function IslaGsh(props: IslaProps & { def: DefRemocn }) {
  const { envolver, surface } = capaGsh(props);
  return (
    <>
      {surface}
      {props.def.tipo === "transicion" ? <MuestraTransicion {...props} envolver={envolver} /> : <IslaReact {...props} envolver={envolver} />}
    </>
  );
}

/** SecuenciaReact con fondos gsh: para pasos o transiciones que los usan. */
export function SecuenciaGsh(props: SecuenciaProps) {
  const { envolver, surface } = capaGsh(props);
  return (
    <>
      {surface}
      <SecuenciaReact {...props} envolver={envolver} />
    </>
  );
}
