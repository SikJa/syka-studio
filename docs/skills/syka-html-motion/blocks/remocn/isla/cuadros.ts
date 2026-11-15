/*
 * Cuadros: el reloj y las utilidades de animación por cuadro que usan los componentes de remocn, escritos por Syka.
 *
 * Los componentes de remocn (MIT) están escritos contra la API pública de Remotion. Remotion tiene su propia
 * licencia y no entra a Syka: este archivo ofrece los mismos nombres (useCurrentFrame, interpolate, spring, Easing,
 * AbsoluteFill, Sequence…) con una implementación propia, escrita desde la documentación pública y desde las
 * fórmulas (oscilador amortiguado, curvas de Bézier, interpolación lineal). No contiene código de Remotion.
 *
 * El cuadro lo pone Syka: isla-react.tsx lee el playhead (`useTicker`) y vuelve a dibujar el árbol de React con el
 * cuadro que corresponde. No hay reloj de pared, así que preview, captura y export muestran lo mismo.
 *
 * Sin JSX a propósito: los archivos del proyecto pasan por la transformación de Solid, y esto es React.
 */

import {
  Children,
  createContext,
  createElement,
  forwardRef,
  Fragment,
  isValidElement,
  useContext,
  useLayoutEffect,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";

// ---------------------------------------------------------------------------
// Reloj

export type VideoConfig = { fps: number; width: number; height: number; durationInFrames: number; id: string; defaultProps: Record<string, unknown>; props: Record<string, unknown>; defaultCodec: null };

type Reloj = VideoConfig & {
  /** Cuadro relativo a la secuencia actual. */
  frame: number;
  /** Retiene la captura o el export hasta que termine un trabajo asíncrono (fuentes, imágenes). */
  hold: (work: Promise<unknown>) => void;
};

const RelojContext = createContext<Reloj | null>(null);

function useReloj(nombre: string): Reloj {
  const reloj = useContext(RelojContext);
  if (!reloj) throw new Error(`${nombre}: el componente tiene que estar dentro de una isla de Syka (isla-react.tsx).`);
  return reloj;
}

export type LienzoProps = { frame: number; fps: number; width: number; height: number; durationInFrames: number; hold?: (work: Promise<unknown>) => void; id?: string; children?: ReactNode };

/** La raíz de una isla: fija el cuadro y las medidas que ven los componentes de adentro. */
export function Lienzo(props: LienzoProps): ReactElement {
  const value: Reloj = {
    frame: props.frame,
    fps: props.fps,
    width: props.width,
    height: props.height,
    durationInFrames: props.durationInFrames,
    id: props.id ?? "syka",
    defaultProps: {},
    props: {},
    defaultCodec: null,
    hold: props.hold ?? (() => {}),
  };
  return createElement(RelojContext.Provider, { value }, props.children);
}

export function useCurrentFrame(): number {
  return useReloj("useCurrentFrame").frame;
}

export function useVideoConfig(): VideoConfig {
  const { frame: _frame, hold: _hold, ...config } = useReloj("useVideoConfig");
  return config;
}

// ---------------------------------------------------------------------------
// Curvas

type Curva = (t: number) => number;

/** Curva de Bézier cúbica con extremos (0,0) y (1,1): despeja el parámetro para x con Newton y, si no converge, bisección. */
function bezier(x1: number, y1: number, x2: number, y2: number): Curva {
  const eje = (a: number, b: number) => (s: number) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s;
  const pendiente = (a: number, b: number) => (s: number) => 3 * (1 - 3 * b + 3 * a) * s * s + 2 * (3 * b - 6 * a) * s + 3 * a;
  const x = eje(x1, x2);
  const y = eje(y1, y2);
  const dx = pendiente(x1, x2);
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let s = t;
    for (let i = 0; i < 8; i++) {
      const error = x(s) - t;
      const d = dx(s);
      if (Math.abs(error) < 1e-7) return y(s);
      if (Math.abs(d) < 1e-7) break;
      s -= error / d;
    }
    let lo = 0;
    let hi = 1;
    s = t;
    for (let i = 0; i < 40; i++) {
      const error = x(s) - t;
      if (Math.abs(error) < 1e-7) break;
      if (error > 0) hi = s;
      else lo = s;
      s = (lo + hi) / 2;
    }
    return y(s);
  };
}

function rebote(t: number): number {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) { const u = t - 1.5 / d; return n * u * u + 0.75; }
  if (t < 2.5 / d) { const u = t - 2.25 / d; return n * u * u + 0.9375; }
  const u = t - 2.625 / d;
  return n * u * u + 0.984375;
}

export const Easing = {
  step0: ((t) => (t > 0 ? 1 : 0)) as Curva,
  step1: ((t) => (t >= 1 ? 1 : 0)) as Curva,
  linear: ((t) => t) as Curva,
  ease: bezier(0.42, 0, 1, 1),
  quad: ((t) => t * t) as Curva,
  cubic: ((t) => t * t * t) as Curva,
  poly: (n: number): Curva => (t) => t ** n,
  sin: ((t) => 1 - Math.cos((t * Math.PI) / 2)) as Curva,
  circle: ((t) => 1 - Math.sqrt(Math.max(0, 1 - t * t))) as Curva,
  exp: ((t) => 2 ** (10 * (t - 1))) as Curva,
  elastic: (bounciness = 1): Curva => {
    const p = bounciness * Math.PI;
    return (t) => 1 - Math.cos((t * Math.PI) / 2) ** 3 * Math.cos(t * p);
  },
  back: (s = 1.70158): Curva => (t) => t * t * ((s + 1) * t - s),
  bounce: rebote as Curva,
  bezier,
  in: (curva: Curva): Curva => curva,
  out: (curva: Curva): Curva => (t) => 1 - curva(1 - t),
  inOut: (curva: Curva): Curva => (t) => (t < 0.5 ? curva(t * 2) / 2 : 1 - curva((1 - t) * 2) / 2),
};

// ---------------------------------------------------------------------------
// Interpolación

type Extrapolacion = "extend" | "clamp" | "identity" | "wrap";
export type InterpolateOptions = { easing?: Curva; extrapolateLeft?: Extrapolacion; extrapolateRight?: Extrapolacion };

/** Lleva `input` del rango de entrada al de salida, tramo por tramo. Por defecto sigue de largo fuera del rango. */
export function interpolate(input: number, inputRange: readonly number[], outputRange: readonly number[], options: InterpolateOptions = {}): number {
  if (inputRange.length !== outputRange.length || inputRange.length < 2) throw new Error("interpolate: los rangos de entrada y salida necesitan el mismo largo, de dos o más valores.");
  const { easing = Easing.linear, extrapolateLeft = "extend", extrapolateRight = "extend" } = options;
  const ultimo = inputRange.length - 1;
  let i = 0;
  while (i < ultimo - 1 && input >= inputRange[i + 1]!) i++;
  const [a, b] = [inputRange[i]!, inputRange[i + 1]!];
  const [desde, hasta] = [outputRange[i]!, outputRange[i + 1]!];
  let valor = input;
  const fuera = valor < a ? extrapolateLeft : valor > b ? extrapolateRight : undefined;
  if (fuera === "identity") return valor;
  if (fuera === "clamp") valor = valor < a ? a : b;
  if (fuera === "wrap") { const ancho = b - a; valor = ancho === 0 ? a : ((((valor - a) % ancho) + ancho) % ancho) + a; }
  if (desde === hasta) return desde;
  if (a === b) return input <= a ? desde : hasta;
  return desde + easing((valor - a) / (b - a)) * (hasta - desde);
}

type RGBA = [number, number, number, number];
const coloresVistos = new Map<string, RGBA>();
let pincel: CanvasRenderingContext2D | null | undefined;

/** Cualquier color de CSS a rojo, verde, azul (0-255) y alfa: lo resuelve el navegador pintando un píxel fuera de pantalla. */
function leerColor(color: string): RGBA {
  const visto = coloresVistos.get(color);
  if (visto) return visto;
  let rgba: RGBA = [0, 0, 0, 1];
  const hex = /^#([0-9a-f]{3,8})$/i.exec(color.trim())?.[1];
  if (hex && [3, 4, 6, 8].includes(hex.length)) {
    const largo = hex.length <= 4 ? hex.replace(/./g, "$&$&") : hex;
    const n = (k: number) => Number.parseInt(largo.slice(k, k + 2), 16);
    rgba = [n(0), n(2), n(4), largo.length === 8 ? n(6) / 255 : 1];
  } else {
    pincel ??= typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (pincel) {
      pincel.clearRect(0, 0, 1, 1);
      pincel.fillStyle = "#000";
      pincel.fillStyle = color;
      pincel.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = pincel.getImageData(0, 0, 1, 1).data;
      // getImageData devuelve el color sin premultiplicar; con alfa 0 no queda nada que leer.
      rgba = [r!, g!, b!, a! / 255];
    }
  }
  coloresVistos.set(color, rgba);
  return rgba;
}

/** Como interpolate, entre colores de CSS. Mezcla en RGB, no sale del rango, y devuelve `rgba(r, g, b, a)`. */
export function interpolateColors(input: number, inputRange: readonly number[], outputRange: readonly string[]): string {
  if (inputRange.length !== outputRange.length || inputRange.length < 2) throw new Error("interpolateColors: los rangos de entrada y salida necesitan el mismo largo, de dos o más valores.");
  const colores = outputRange.map(leerColor);
  const canal = (k: number) => interpolate(input, inputRange, colores.map((c) => c[k]!), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const byte = (k: number) => Math.round(Math.min(255, Math.max(0, canal(k))));
  return `rgba(${byte(0)}, ${byte(1)}, ${byte(2)}, ${Number(Math.min(1, Math.max(0, canal(3))).toFixed(3))})`;
}

// ---------------------------------------------------------------------------
// Resorte

export type SpringConfig = { damping?: number; mass?: number; stiffness?: number; overshootClamping?: boolean };
export type SpringOptions = { frame: number; fps: number; config?: SpringConfig; from?: number; to?: number; durationInFrames?: number; durationRestThreshold?: number; delay?: number; reverse?: boolean };

/** Avance de 0 a 1 de un oscilador amortiguado que parte en reposo, a los `t` segundos (solución cerrada). */
function avanceResorte(t: number, { damping = 10, mass = 1, stiffness = 100 }: SpringConfig): number {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  if (zeta === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const raiz = w0 * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * w0 + raiz;
  const r2 = -zeta * w0 - raiz;
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

const medidas = new Map<string, number>();

/** Cuántos cuadros tarda un resorte en quedar a menos de `threshold` de su destino, sin volver a salir. */
export function measureSpring(options: { fps: number; config?: SpringConfig; threshold?: number; from?: number; to?: number }): number {
  const { fps, config = {}, threshold = 0.005, from = 0, to = 1 } = options;
  const clave = JSON.stringify([fps, config.damping, config.mass, config.stiffness, config.overshootClamping, threshold, from, to]);
  const medido = medidas.get(clave);
  if (medido !== undefined) return medido;
  const rango = Math.abs(to - from) || 1;
  const tope = Math.ceil(fps * 60);
  let ultimoFuera = 0;
  let quietos = 0;
  for (let f = 0; f <= tope; f++) {
    let avance = avanceResorte(f / fps, config);
    if (config.overshootClamping) avance = Math.min(1, avance);
    if (Math.abs(1 - avance) * rango >= threshold) { ultimoFuera = f; quietos = 0; }
    // Dos segundos seguidos adentro: la envolvente solo decrece, ya no vuelve a salir.
    else if (++quietos > fps * 2) break;
  }
  const cuadros = ultimoFuera + 1;
  medidas.set(clave, cuadros);
  return cuadros;
}

/** Un resorte de `from` a `to` evaluado en `frame`. Con `durationInFrames`, se estira para asentarse justo ahí. */
export function spring(options: SpringOptions): number {
  const { fps, config = {}, from = 0, to = 1, durationInFrames, durationRestThreshold, delay = 0, reverse = false } = options;
  let frame = options.frame - delay;
  const natural = durationInFrames !== undefined || reverse ? measureSpring({ fps, config, threshold: durationRestThreshold, from, to }) : 0;
  if (reverse) frame = (durationInFrames ?? natural) - frame;
  if (frame <= 0) return from;
  if (durationInFrames !== undefined) {
    if (frame >= durationInFrames) return to;
    frame = (frame * natural) / durationInFrames;
  }
  let avance = avanceResorte(frame / fps, config);
  if (config.overshootClamping) avance = Math.min(1, avance);
  return from + (to - from) * avance;
}

// ---------------------------------------------------------------------------
// Azar con semilla

/** Un número en [0, 1) que depende solo de la semilla: el mismo en cada cuadro y en cada render. */
export function random(seed: number | string | null | undefined): number {
  if (seed === null) return Math.random();
  const texto = String(seed);
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = (h ^ (h >>> 15)) >>> 0;
  a = (a + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// ---------------------------------------------------------------------------
// Capas y tiempo

type DivProps = { style?: CSSProperties; className?: string; children?: ReactNode } & Record<string, unknown>;

const LLENO: CSSProperties = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column" };

/** Una capa que ocupa todo el lienzo; las que siguen se apilan encima. */
export const AbsoluteFill = forwardRef<HTMLDivElement, DivProps>(function AbsoluteFill({ style, children, ...resto }, ref) {
  return createElement("div", { ...resto, ref, style: { ...LLENO, ...style } }, children);
});

export type SequenceProps = { from?: number; durationInFrames?: number; layout?: "absolute-fill" | "none"; style?: CSSProperties; className?: string; name?: string; children?: ReactNode } & Record<string, unknown>;

/** Corre el cero del tiempo de sus hijos a `from` y los muestra solo durante `durationInFrames`. */
export function Sequence({ from = 0, durationInFrames = Number.POSITIVE_INFINITY, layout = "absolute-fill", style, className, children }: SequenceProps): ReactElement | null {
  const reloj = useReloj("Sequence");
  const local = reloj.frame - from;
  if (local < 0 || local >= durationInFrames) return null;
  const duracion = Math.min(durationInFrames, Math.max(0, reloj.durationInFrames - from));
  const adentro = createElement(RelojContext.Provider, { value: { ...reloj, frame: local, durationInFrames: duracion } }, children);
  return layout === "none" ? adentro : createElement(AbsoluteFill, { style, className }, adentro);
}

type SeriesSequenceProps = Omit<SequenceProps, "from"> & { durationInFrames: number; offset?: number };

function SeriesSequence(_props: SeriesSequenceProps): ReactElement | null {
  return null;
}

/** Los hijos directos de una serie, con los fragmentos abiertos. */
export function hijosDeSerie(children: ReactNode): ReactElement<Record<string, unknown>>[] {
  return Children.toArray(children).flatMap((hijo) => {
    if (!isValidElement(hijo)) return [];
    const elemento = hijo as ReactElement<Record<string, unknown>>;
    return elemento.type === Fragment ? hijosDeSerie(elemento.props.children as ReactNode) : [elemento];
  });
}

/** Secuencias una detrás de otra: cada `Series.Sequence` empieza donde termina la anterior (más su `offset`). */
export function Series({ children }: { children?: ReactNode }): ReactElement {
  let cursor = 0;
  const partes = hijosDeSerie(children).map((hijo, i) => {
    const { durationInFrames, offset = 0, ...resto } = hijo.props as unknown as SeriesSequenceProps;
    const from = cursor + offset;
    cursor = from + durationInFrames;
    return createElement(Sequence, { key: hijo.key ?? i, ...resto, from, durationInFrames });
  });
  return createElement(Fragment, null, partes);
}
Series.Sequence = SeriesSequence;

/** Repite a sus hijos cada `durationInFrames`, `times` veces (sin `times`, siempre). */
export function Loop({ durationInFrames, times = Number.POSITIVE_INFINITY, layout, style, children }: { durationInFrames: number; times?: number; layout?: "absolute-fill" | "none"; style?: CSSProperties; children?: ReactNode }): ReactElement | null {
  const { frame } = useReloj("Loop");
  const vuelta = Math.floor(frame / durationInFrames);
  if (frame < 0 || vuelta >= times) return null;
  return createElement(Sequence, { from: vuelta * durationInFrames, durationInFrames, layout, style }, children);
}

/** Deja a sus hijos clavados en un cuadro. */
export function Freeze({ frame, children }: { frame: number; children?: ReactNode }): ReactElement {
  const reloj = useReloj("Freeze");
  return createElement(RelojContext.Provider, { value: { ...reloj, frame } }, children);
}

// ---------------------------------------------------------------------------
// Esperas: fuentes e imágenes

const pendientes = new Map<number, () => void>();
let siguiente = 1;
let retenerActual: ((work: Promise<unknown>) => void) | undefined;

/** isla-react.tsx avisa acá cuál es el `hold` de Syka mientras dibuja, para las esperas pedidas fuera de un hook. */
export function conRetencion<T>(hold: ((work: Promise<unknown>) => void) | undefined, fn: () => T): T {
  const anterior = retenerActual;
  retenerActual = hold;
  try { return fn(); } finally { retenerActual = anterior; }
}

/** Pide que la captura espere. Devuelve la ficha que hay que pasarle a continueRender. */
export function delayRender(_label?: string): number {
  const ficha = siguiente++;
  const espera = new Promise<void>((resolve) => pendientes.set(ficha, resolve));
  retenerActual?.(espera);
  return ficha;
}

export function continueRender(ficha: number): void {
  pendientes.get(ficha)?.();
  pendientes.delete(ficha);
}

export function cancelRender(error: unknown): never {
  throw error instanceof Error ? error : new Error(String(error));
}

export function useDelayRender(): { delayRender: typeof delayRender; continueRender: typeof continueRender; cancelRender: typeof cancelRender } {
  const { hold } = useReloj("useDelayRender");
  return {
    delayRender: () => {
      const ficha = siguiente++;
      hold(new Promise<void>((resolve) => pendientes.set(ficha, resolve)));
      return ficha;
    },
    continueRender,
    cancelRender,
  };
}

/**
 * Archivos del proyecto ya resueltos por Syka: ruta -> URL que el navegador puede cargar (blob:). Syka solo resuelve
 * rutas en los <img> que crea Solid; isla-react.tsx monta uno oculto por cada archivo que piden las props y anota
 * acá la URL que recibe.
 */
const ARCHIVOS = new Map<string, string>();

export function registrarArchivo(ruta: string, url: string): void {
  ARCHIVOS.set(ruta.replace(/^\.?\//, ""), url);
}

/** Una ruta de archivo del proyecto. Devuelve la URL resuelta por Syka si ya la hay; si no, la ruta tal cual. */
export function staticFile(path: string): string {
  return ARCHIVOS.get(path.replace(/^\.?\//, "")) ?? path;
}

/** Una imagen que retiene la captura hasta estar decodificada. */
export const Img = forwardRef<HTMLImageElement, Record<string, unknown> & { src?: string }>(function Img(props, ref) {
  const { hold } = useReloj("Img");
  const [, setLista] = useState(false);
  // En la fase de layout: corre dentro del flushSync del cuadro, antes de que la captura lo tome.
  useLayoutEffect(() => {
    if (!props.src) return;
    const imagen = new Image();
    imagen.src = staticFile(props.src);
    hold(imagen.decode().then(() => setLista(true), () => {}));
  }, [props.src, hold]);
  return createElement("img", { ...props, src: props.src ? staticFile(props.src) : props.src, ref });
});

// ---------------------------------------------------------------------------
// Entorno

const ENTORNO = { isStudio: false, isRendering: true, isPlayer: false, isReadOnlyStudio: false, isClientSideRendering: true };
export const getRemotionEnvironment = () => ENTORNO;
export const useRemotionEnvironment = () => ENTORNO;

/** Tarjeta lisa con un texto: el relleno de muestra de una transición cuando no se le pasan escenas. */
export function Tarjeta({ color = "#111111", tinta = "#ffffff", texto = "" }: { color?: string; tinta?: string; texto?: string }): ReactElement {
  const { height } = useReloj("Tarjeta");
  return createElement(
    AbsoluteFill,
    { style: { background: color, color: tinta, alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: height * 0.12, letterSpacing: "-0.03em" } },
    texto,
  );
}
