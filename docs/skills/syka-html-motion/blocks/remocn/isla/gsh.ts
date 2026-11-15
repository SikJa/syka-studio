/*
 * Reemplazo de `@/lib/remocn/gsh/gsh-ground` (remocn, MIT) para la isla de React.
 *
 * El GshGround original dibuja un degradado WebGL en un <canvas>, y un <canvas> no sobrevive dentro de una caja
 * <html> de Syka. Este no dibuja nada: deja una capa transparente en el mismo lugar del árbol y le avisa a la isla
 * (IslaGsh, en ../isla-gsh.tsx) qué fondo va, con qué parámetros, en qué tiempo, dónde y con qué opacidad. La isla lo
 * dibuja con el mismo motor de remocn (./gsh-motor.remocn.js) en un <surface> nativo debajo de la caja, así que el
 * resto del componente queda encima, como en el original.
 *
 * El tiempo se calcula igual que en remocn: timeOffset + (cuadro / fps) * timeScale, con el cuadro de la isla (que
 * sale del playhead). Mismo tiempo, mismo cuadro.
 *
 * Lo que el original pintaba debajo del fondo (el color de base de la raíz del componente) queda tapado por el
 * degradado, que es opaco. Como la caja <html> va encima del <surface>, ese color de base taparía el degradado: por
 * eso las capas de más afuera que el fondo cubre entero se vuelven transparentes y su color se pinta en el <surface>,
 * debajo del degradado (sirve cuando el fondo tiene opacidad parcial, por ejemplo en un fundido).
 */

import { createContext, createElement, useContext, useId, useLayoutEffect, useRef, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "./cuadros";
import { GSH_PRESETS, gshParams } from "./gsh-motor.remocn.js";

export { GSH_PRESETS, gshParams };

/** Un rectángulo en fracciones de la raíz de la isla (0 a 1). */
export type Rect = { x: number; y: number; w: number; h: number };

/** Lo que la isla necesita para dibujar un fondo. */
export type CapaFondo = {
  /** Parámetros ya resueltos (preset + params), como los recibe el motor. */
  params: Record<string, unknown>;
  /** JSON de `params`: identifica el renderer. */
  clave: string;
  /** Segundos de la animación del degradado. */
  t: number;
  fps: number;
  /** Tamaño en píxeles del lienzo WebGL, igual que en remocn (ancho del lienzo por `resolution`). */
  pw: number;
  ph: number;
  rect: Rect;
  /** Opacidad acumulada del fondo y sus contenedores. */
  alpha: number;
  /** Colores de los contenedores que el fondo cubre, de afuera hacia adentro. */
  bajo: { rect: Rect; color: string }[];
  /** El elemento que ocupa el lugar del fondo: da el orden de apilado entre varios fondos. */
  el: Element;
};

export type AnfitrionGsh = { poner(id: string, capa: CapaFondo): void; quitar(id: string): void };

const AnfitrionContext = createContext<AnfitrionGsh | null>(null);

/** La raíz que IslaGsh pone alrededor del componente: da el anfitrión y la caja contra la que se mide. */
export function RaizGsh(props: { anfitrion: AnfitrionGsh; children?: ReactNode }): ReactElement {
  return createElement(
    AnfitrionContext.Provider,
    { value: props.anfitrion },
    createElement("div", { "data-gsh-raiz": "", style: { position: "absolute", left: 0, top: 0, width: "100%", height: "100%" } }, props.children),
  );
}

export type GshGroundProps = {
  preset?: string;
  params?: Record<string, unknown>;
  timeOffset?: number;
  timeScale?: number;
  resolution?: number;
  style?: CSSProperties;
};

const TRANSPARENTE = /^(transparent|rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\))$/;
/** Color original de cada contenedor que se volvió transparente, y su `background` en línea para devolverlo. */
const guardados = new WeakMap<HTMLElement, { color: string; enLinea: string }>();

function relativo(el: Element, R: DOMRect): Rect {
  const r = el.getBoundingClientRect();
  return { x: (r.left - R.left) / R.width, y: (r.top - R.top) / R.height, w: r.width / R.width, h: r.height / R.height };
}

const dentro = (a: Rect, b: Rect, e = 0.002) => a.x >= b.x - e && a.y >= b.y - e && a.x + a.w <= b.x + b.w + e && a.y + a.h <= b.y + b.h + e;

/** Mide el fondo contra la raíz y despeja los contenedores que tapa. */
function medir(el: HTMLElement): Pick<CapaFondo, "rect" | "alpha" | "bajo"> {
  const raiz = el.closest("[data-gsh-raiz]");
  const R = raiz?.getBoundingClientRect();
  if (!raiz || !R || R.width === 0 || R.height === 0) return { rect: { x: 0, y: 0, w: 1, h: 1 }, alpha: 1, bajo: [] };
  const rect = relativo(el, R);
  let alpha = 1;
  const bajo: CapaFondo["bajo"] = [];
  for (let nodo: HTMLElement | null = el; nodo && nodo !== raiz; nodo = nodo.parentElement) {
    const estilo = getComputedStyle(nodo);
    alpha *= Number(estilo.opacity);
    if (nodo === el) continue;
    const suyo = relativo(nodo, R);
    if (!dentro(suyo, rect)) continue;
    const color = estilo.backgroundColor;
    if (!TRANSPARENTE.test(color) || estilo.backgroundImage !== "none") {
      // React volvió a escribir su fondo (o es la primera vez): se anota y se despeja.
      const previo = guardados.get(nodo);
      guardados.set(nodo, { color, enLinea: previo?.enLinea ?? nodo.style.getPropertyValue("background") });
      nodo.style.setProperty("background", "transparent");
    }
    const guardado = guardados.get(nodo);
    if (guardado && !TRANSPARENTE.test(guardado.color)) bajo.unshift({ rect: suyo, color: guardado.color });
  }
  return { rect, alpha, bajo };
}

/** Devuelve a los contenedores el fondo que tenían, cuando el fondo gsh se desmonta. */
function restaurar(el: HTMLElement | null) {
  const raiz = el?.closest("[data-gsh-raiz]");
  for (let nodo = el?.parentElement ?? null; nodo && nodo !== raiz; nodo = nodo.parentElement) {
    const guardado = guardados.get(nodo);
    if (!guardado) continue;
    guardados.delete(nodo);
    if (guardado.enLinea) nodo.style.setProperty("background", guardado.enLinea);
    else nodo.style.removeProperty("background");
  }
}

export function GshGround({ preset, params, timeOffset = 0, timeScale = 1, resolution = 0.5, style }: GshGroundProps): ReactElement {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const anfitrion = useContext(AnfitrionContext);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const resueltos = gshParams(preset, params) as Record<string, unknown> & { background: string };
  const clave = JSON.stringify(resueltos);

  // Sin deps: corre en cada cuadro, después de que React escribió el DOM de este cuadro.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!anfitrion || !el) return;
    anfitrion.poner(id, {
      params: resueltos,
      clave,
      t: timeOffset + (frame / fps) * timeScale,
      fps,
      pw: Math.max(2, Math.round((width * resolution) / 2) * 2),
      ph: Math.max(2, Math.round((height * resolution) / 2) * 2),
      ...medir(el),
      el,
    });
  });

  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      anfitrion?.quitar(id);
      restaurar(el);
    };
  }, [anfitrion, id]);

  // Fuera de IslaGsh no hay quien dibuje el degradado: queda el color de fondo, como el respaldo de remocn sin WebGL.
  const fondo = anfitrion ? "transparent" : resueltos.background;
  return createElement(AbsoluteFill, { ref, "data-gsh": "", style: { ...style, background: fondo } });
}
