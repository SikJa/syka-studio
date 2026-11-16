/*
 * Isla de React dentro de una caja <html> de Syka, llevada por el playhead.
 *
 * Los componentes de remocn (MIT) son de React y animan por cuadro. Syka es Solid: acá se monta un árbol de React
 * adentro de la caja y, cada vez que cambia el tiempo de la escena, se lo vuelve a dibujar de forma sincrónica con el
 * cuadro que corresponde (`flushSync`). No corre ningún reloj propio: preview, scrub, captura y export muestran el
 * mismo cuadro para el mismo tiempo. El runtime de Remotion no participa: los componentes importan ./isla/cuadros.
 *
 * Copiar a `bloques/remocn/` del proyecto junto con la carpeta `isla/` y el bloque. React y react-dom vienen con Syka
 * (el compilador de proyectos los entrega como a solid-js): el proyecto no los instala.
 *
 * Costo: cada isla anota en `globalThis.__sykaIslas[nombre]` cuántos cuadros dibujó y cuánto tardó (ms total y
 * máximo). Sirve para medir varias islas reproduciendo; no cambia lo que se dibuja.
 *
 * - IslaReact: un componente. `props` son las del componente de remocn (textos, colores, datos).
 * - SecuenciaReact: varios componentes seguidos, con transiciones de remocn entre medio (`pasos`).
 *
 * El componente se diseñó para un lienzo (casi siempre 1280 x 720 a 30 cuadros por segundo). La caja lo escala para
 * que entre: en una escena de otro formato el lienzo toma la proporción de la caja.
 */

import { useTicker } from "@diffusionstudio/jsx";
import { Component, createElement, type ComponentType, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { createEffect, For, onCleanup, onMount } from "solid-js";
import { conRetencion, Lienzo, registrarArchivo, Tarjeta } from "./isla/cuadros";
import { linearTiming, TransitionSeries, type TransitionPresentation } from "./isla/transiciones";

export type DefRemocn = {
  name: string;
  tipo: "componente" | "transicion";
  /** El componente de React (tipo "componente"). */
  componente?: ComponentType<any>;
  /** La función que arma la presentación (tipo "transicion"). */
  presentacion?: (props?: any) => TransitionPresentation<any>;
  /** Cuadros por segundo con los que se escribió la animación. */
  fps: number;
  /** Cuadros que tarda en completarse. */
  frames: number;
  /** Lienzo para el que se diseñó. */
  width: number;
  height: number;
  /** Familias incluidas en Syka que hay que cargar para que el HTML las encuentre. */
  fuentes: string[];
  fondo?: string;
  /** Datos sin los que el componente no dibuja nada (la transcripción de un caption): los de ejemplo, si el proyecto no pasa los suyos. */
  porDefecto?: Record<string, unknown>;
  /** Estilo de una caja alrededor del componente, para el que no se ubica solo (un caption va abajo, centrado). */
  envoltura?: Record<string, string | number>;
};

/** El componente con sus datos de ejemplo debajo de los del proyecto y, si la pide, dentro de su envoltura. */
function montarComponente(def: DefRemocn, propias?: Record<string, unknown>) {
  const componente = createElement(def.componente!, { ...def.porDefecto, ...propias });
  return def.envoltura ? createElement("div", { style: def.envoltura }, componente) : componente;
}

type Caja = {
  id: string;
  start: number;
  end: number;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  /** Factor entre el lienzo del componente y la caja. Por defecto, el mayor que deja entrar el lienzo entero. */
  escala?: number;
  /** 2 lo pasa al doble de velocidad; 0.5, a la mitad. */
  velocidad?: number;
  /** Cuadros con decimales: movimiento más fino en escenas de más de 30 cuadros por segundo. Probar antes de usar. */
  suave?: boolean;
  /** Color detrás del componente. Sin esto, transparente: se ve lo que haya debajo en la escena. */
  fondo?: string;
  /**
   * Archivos del proyecto que el componente carga (imágenes). Las rutas que aparecen en `props` se toman solas;
   * esto es para las que el componente arma por su cuenta (con staticFile, por ejemplo).
   */
  archivos?: string[];
  /** Envuelve el árbol de React de la isla (lo usa IslaGsh, en isla-gsh.tsx, para dibujar los fondos gsh en nativo). */
  envolver?: (contenido: ReactNode) => ReactNode;
};

/** Una ruta relativa del proyecto a una imagen (no una URL ni un data:). */
const RUTA_DE_IMAGEN = /^(?![a-z][a-z0-9+.-]*:)(?!\/\/)[^\s"'<>]+\.(png|jpe?g|webp|gif|svg|avif)$/i;

/** Las rutas de imágenes del proyecto que aparecen en las props, a cualquier profundidad. */
function rutasEn(valor: unknown, rutas = new Set<string>(), visto = new Set<unknown>()): Set<string> {
  if (typeof valor === "string") {
    if (RUTA_DE_IMAGEN.test(valor)) rutas.add(valor);
  } else if (valor && typeof valor === "object" && !visto.has(valor)) {
    visto.add(valor);
    for (const hijo of Object.values(valor)) rutasEn(hijo, rutas, visto);
  }
  return rutas;
}

export type IslaProps = Caja & {
  /** Las props del componente de remocn. Las que falten usan su valor por defecto (de ejemplo y en inglés). */
  props?: Record<string, unknown>;
  /**
   * Último cuadro que se dibuja; después queda quieto ahí. Por defecto, el último de la animación: pasado ese, el
   * componente ya no cambia y no vale la pena redibujarlo. Subirlo si el componente sigue moviéndose (un loop).
   */
  tope?: number;
};

export type Paso =
  | { def: DefRemocn; props?: Record<string, unknown>; /** Cuadros en pantalla; por defecto, los del componente. */ frames?: number }
  | { transicion: DefRemocn; props?: Record<string, unknown>; /** Cuadros que dura; por defecto, los de la transición. */ frames?: number }
  | { tarjeta: { color?: string; tinta?: string; texto?: string }; frames: number };

export type SecuenciaProps = Caja & { pasos: Paso[]; lienzo?: { width: number; height: number; fps?: number } };

/** Si un componente rompe, la caja queda vacía y el error va a la consola con su nombre; el resto de la escena sigue. */
class Limite extends Component<{ nombre: string; children?: ReactNode }, { roto: boolean }> {
  state = { roto: false };
  static getDerivedStateFromError() {
    return { roto: true };
  }
  componentDidCatch(error: unknown) {
    console.error(`[isla ${this.props.nombre}]`, error);
  }
  render() {
    return this.state.roto ? null : this.props.children;
  }
}

type Costo = { cuadros: number; ms: number; max: number };

function anotarCosto(id: string, ms: number) {
  const global = globalThis as { __sykaIslas?: Record<string, Costo> };
  const tabla = (global.__sykaIslas ??= {});
  const costo = (tabla[id] ??= { cuadros: 0, ms: 0, max: 0 });
  costo.cuadros++;
  costo.ms += ms;
  costo.max = Math.max(costo.max, ms);
}

type Montaje = Caja & { nombre: string; fps: number; frames: number; /** Último cuadro que se dibuja: pasado ese, queda quieto ahí. */ tope?: number; lienzo: { width: number; height: number }; fuentes: string[]; contenido: () => ReactNode };

function Isla(props: Montaje) {
  const { time, hold } = useTicker();
  const width = props.width ?? 1920;
  const height = props.height ?? 1080;
  const escala = props.escala ?? Math.min(width / props.lienzo.width, height / props.lienzo.height);
  // El lienzo toma la proporción de la caja: el componente ve, como mínimo, las medidas para las que se diseñó.
  const lienzo = { width: Math.round(width / escala), height: Math.round(height / escala) };
  let montaje!: HTMLDivElement;
  let root: Root | undefined;
  let ultimo = Number.NaN;
  let tanda = 0;
  let disposed = false;

  const cuadro = (t: number) => {
    const f = Math.min(props.tope ?? Number.POSITIVE_INFINITY, Math.max(0, (t - props.start) * props.fps * (props.velocidad ?? 1)));
    // Un cuadro entero por cada 1/fps; el margen cubre el redondeo de (n / fps) * fps.
    return props.suave ? f : Math.floor(f + 1e-4);
  };

  const pintar = (t: number, forzar = false) => {
    if (!root) return;
    // Fuera de su tramo la caja no se ve: no se redibuja (el editor le pasa el playhead a todas las escenas).
    if (!forzar && (t < props.start || t > props.end)) return;
    const frame = cuadro(t);
    if (frame === ultimo && !forzar) return;
    ultimo = frame;
    const desde = performance.now();
    conRetencion(hold, () =>
      flushSync(() =>
        root!.render(
          createElement(
            Lienzo,
            { key: tanda, frame, fps: props.fps, width: lienzo.width, height: lienzo.height, durationInFrames: props.frames, hold, id: props.nombre },
            createElement(Limite, { nombre: props.nombre }, props.envolver ? props.envolver(props.contenido()) : props.contenido()),
          ),
        ),
      ),
    );
    anotarCosto(props.id, performance.now() - desde);
  };

  // Archivos del proyecto: Syka solo resuelve rutas en los <img> que crea Solid. Se monta uno oculto por archivo y,
  // cuando Syka le pone su URL (blob:), se la anota para que staticFile e Img del componente la usen.
  const archivos = [...new Set(props.archivos ?? [])];
  const ocultas: HTMLImageElement[] = [];
  const resolverArchivos = () =>
    Promise.all(
      archivos.map(
        (ruta, i) =>
          new Promise<void>((listo) => {
            const imagen = ocultas[i];
            const anotar = () => {
              if (!/^(blob|data):/.test(imagen.src)) return false;
              registrarArchivo(ruta, imagen.src);
              return true;
            };
            if (!imagen || anotar()) return listo();
            const observador = new MutationObserver(() => {
              if (!anotar()) return;
              observador.disconnect();
              clearTimeout(limite);
              listo();
            });
            // Un archivo que no aparece no frena la escena para siempre: el componente lo verá roto.
            const limite = setTimeout(() => {
              observador.disconnect();
              console.warn(`[isla ${props.nombre}] no se pudo cargar ${ruta}`);
              listo();
            }, 15000);
            observador.observe(imagen, { attributes: true, attributeFilter: ["src"] });
          }),
      ),
    );

  // Una fuente que termina de cargar después del primer dibujo cambia las medidas de texto que los componentes
  // guardan: se monta de nuevo para que midan con la tipografía real.
  const alCargarFuentes = () => {
    if (!root || disposed) return;
    tanda++;
    pintar(time(), true);
  };

  onMount(() => {
    // Después de las fuentes, igual que useGsap. Captura y export esperan este trabajo antes del primer cuadro.
    const listo = Promise.all([document.fonts.ready, resolverArchivos()]).then(() => {
      if (disposed) return;
      root = createRoot(montaje);
      pintar(time(), true);
      document.fonts.addEventListener("loadingdone", alCargarFuentes);
    });
    hold(listo);
  });

  createEffect(() => pintar(time()));

  onCleanup(() => {
    disposed = true;
    document.fonts.removeEventListener("loadingdone", alCargarFuentes);
    root?.unmount();
    root = undefined;
  });

  return (
    <>
      <For each={props.fuentes}>
        {(family) => (
          <For each={[400, 500, 600, 700]}>
            {(weight) => (
              <text x={0} y={0} width={40} opacity={0} fontFamily={family} fontWeight={weight} fontSize={10} color="#000000" start={props.start} end={props.end}>
                a
              </text>
            )}
          </For>
        )}
      </For>
      <html id={props.id} x={props.x ?? 0} y={props.y ?? 0} width={width} height={height} start={props.start} end={props.end}>
        <div style={`position:relative;width:${width}px;height:${height}px;overflow:hidden;${props.fondo ? `background:${props.fondo};` : ""}`}>
          <For each={archivos}>
            {(ruta, i) => <img ref={(el) => (ocultas[i()] = el)} src={ruta} alt="" style="position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;" />}
          </For>
          <div
            ref={montaje}
            style={`position:absolute;left:0;top:0;width:${lienzo.width}px;height:${lienzo.height}px;${escala === 1 ? "" : `zoom:${escala};`}`}
          />
        </div>
      </html>
    </>
  );
}

/** Un componente de remocn en una caja <html>. */
export function IslaReact(props: IslaProps & { def: DefRemocn }) {
  const def = props.def;
  if (!def.componente) throw new Error(`${def.name} es una transición: va dentro de SecuenciaReact, entre dos pasos.`);
  return (
    <Isla
      {...props}
      nombre={def.name}
      fps={def.fps}
      frames={def.frames}
      lienzo={{ width: def.width, height: def.height }}
      fuentes={def.fuentes}
      tope={props.tope ?? def.frames - 1}
      archivos={[...rutasEn(props.props), ...(props.archivos ?? [])]}
      fondo={props.fondo ?? def.fondo}
      contenido={() => montarComponente(def, props.props)}
    />
  );
}

/** Varios componentes seguidos en una misma caja, con transiciones de remocn entre medio. */
export function SecuenciaReact(props: SecuenciaProps) {
  const defs = props.pasos.flatMap((paso) => ("def" in paso ? [paso.def] : "transicion" in paso ? [paso.transicion] : []));
  const primero = props.pasos.find((paso): paso is Extract<Paso, { def: DefRemocn }> => "def" in paso)?.def;
  const fps = props.lienzo?.fps ?? primero?.fps ?? 30;
  const lienzo = props.lienzo ?? { width: primero?.width ?? 1280, height: primero?.height ?? 720 };
  const frames = props.pasos.reduce((total, paso) => {
    if ("transicion" in paso) return total - (paso.frames ?? paso.transicion.frames);
    return total + ("def" in paso ? (paso.frames ?? paso.def.frames) : paso.frames);
  }, 0);

  const contenido = () =>
    createElement(
      TransitionSeries,
      null,
      props.pasos.map((paso, i) => {
        if ("transicion" in paso) {
          if (!paso.transicion.presentacion) throw new Error(`${paso.transicion.name} no es una transición.`);
          return createElement(TransitionSeries.Transition, {
            key: i,
            presentation: paso.transicion.presentacion(paso.props ?? {}),
            timing: linearTiming({ durationInFrames: paso.frames ?? paso.transicion.frames }),
          });
        }
        if ("tarjeta" in paso) return createElement(TransitionSeries.Sequence, { key: i, durationInFrames: paso.frames }, createElement(Tarjeta, paso.tarjeta));
        if (!paso.def.componente) throw new Error(`${paso.def.name} es una transición: usá { transicion: … }.`);
        return createElement(TransitionSeries.Sequence, { key: i, durationInFrames: paso.frames ?? paso.def.frames }, montarComponente(paso.def, paso.props));
      }),
    );

  return (
    <Isla
      {...props}
      nombre={defs.map((def) => def.name).join(" > ") || "secuencia"}
      fps={fps}
      frames={frames}
      tope={frames - 1}
      lienzo={lienzo}
      fuentes={[...new Set(defs.flatMap((def) => def.fuentes))]}
      archivos={[...rutasEn(props.pasos.map((paso) => ("props" in paso ? paso.props : undefined))), ...(props.archivos ?? [])]}
      contenido={contenido}
    />
  );
}

/** Una transición sola entre dos tarjetas de muestra, para verla antes de usarla. */
export function MuestraTransicion(props: Caja & { def: DefRemocn; props?: Record<string, unknown> }) {
  const cola = Math.max(12, Math.round(props.def.fps * 0.6));
  return (
    <SecuenciaReact
      {...props}
      lienzo={{ width: props.def.width, height: props.def.height, fps: props.def.fps }}
      pasos={[
        { tarjeta: { color: "#F2EFE8", tinta: "#111111", texto: "Antes" }, frames: cola + props.def.frames },
        { transicion: props.def, props: props.props },
        { tarjeta: { color: "#16161A", tinta: "#F2EFE8", texto: "Después" }, frames: cola + props.def.frames },
      ]}
    />
  );
}
