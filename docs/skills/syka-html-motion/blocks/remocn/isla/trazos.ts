/*
 * Medidas y cambios sobre trazos SVG para los componentes de remocn, escritos por Syka: el largo, el punto y la
 * tangente salen del propio navegador (SVGPathElement); el resto, de un lector de trazos propio. No contiene código
 * de @remotion/paths.
 *
 * Cubre lo que usan los registros de remocn y snapcn: getLength, getPointAtLength, getTangentAtLength, evolvePath,
 * getSubpaths, getBoundingBox, reversePath e interpolatePath. Lo que falte (warpPath, por ejemplo) no está: el
 * importador rechaza el componente que lo pida hasta que se sume acá.
 */

const SVG = "http://www.w3.org/2000/svg";
const trazos = new Map<string, SVGPathElement>();

function trazo(d: string): SVGPathElement {
  let path = trazos.get(d);
  if (!path) {
    path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    trazos.set(d, path);
  }
  return path;
}

export function getLength(d: string): number {
  return trazo(d).getTotalLength();
}

export function getPointAtLength(d: string, length: number): { x: number; y: number } {
  const { x, y } = trazo(d).getPointAtLength(length);
  return { x, y };
}

/** Dirección del trazo a esa distancia, como vector unitario. */
export function getTangentAtLength(d: string, length: number): { x: number; y: number } {
  const path = trazo(d);
  const total = path.getTotalLength();
  const paso = Math.min(0.5, total / 1000) || 0.001;
  const a = path.getPointAtLength(Math.max(0, length - paso));
  const b = path.getPointAtLength(Math.min(total, length + paso));
  const largo = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / largo, y: (b.y - a.y) / largo };
}

/** Los dos atributos que dejan dibujada la fracción `progress` (0 a 1) del trazo. */
export function evolvePath(progress: number, d: string): { strokeDasharray: string; strokeDashoffset: number } {
  const largo = getLength(d);
  return { strokeDasharray: `${largo} ${largo}`, strokeDashoffset: largo * (1 - progress) };
}

// ---------------------------------------------------------------------------
// Lector de trazos: todo pasa a comandos absolutos M, L, C, Q, A y Z.

type Punto = [number, number];
type Tramo =
  | { t: "M"; p: Punto }
  | { t: "L"; p: Punto }
  | { t: "C"; c1: Punto; c2: Punto; p: Punto }
  | { t: "Q"; c: Punto; p: Punto }
  | { t: "A"; rx: number; ry: number; giro: number; grande: number; barrido: number; p: Punto }
  | { t: "Z" };

const ARGUMENTOS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

function leer(d: string): Tramo[] {
  const fichas = d.match(/[a-df-zA-DF-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? [];
  const tramos: Tramo[] = [];
  let i = 0;
  let actual: Punto = [0, 0];
  let inicio: Punto = [0, 0];
  let control: Punto | undefined;
  let controlQ: Punto | undefined;
  let comando = "";
  while (i < fichas.length) {
    if (/[a-zA-Z]/.test(fichas[i])) comando = fichas[i++];
    else if (!comando) throw new Error(`Trazo inválido: ${d}`);
    const mayus = comando.toUpperCase();
    const relativo = comando !== mayus;
    const n = ARGUMENTOS[mayus];
    if (n === undefined) throw new Error(`Comando de trazo desconocido: ${comando}`);
    const v = fichas.slice(i, i + n).map(Number);
    i += n;
    const abs = (x: number, y: number): Punto => (relativo ? [actual[0] + x, actual[1] + y] : [x, y]);
    let previoC: Punto | undefined;
    let previoQ: Punto | undefined;
    switch (mayus) {
      case "M":
        actual = abs(v[0], v[1]);
        inicio = actual;
        tramos.push({ t: "M", p: actual });
        // Los pares que siguen a un M son L.
        comando = relativo ? "l" : "L";
        break;
      case "L":
        actual = abs(v[0], v[1]);
        tramos.push({ t: "L", p: actual });
        break;
      case "H":
        actual = [relativo ? actual[0] + v[0] : v[0], actual[1]];
        tramos.push({ t: "L", p: actual });
        break;
      case "V":
        actual = [actual[0], relativo ? actual[1] + v[0] : v[0]];
        tramos.push({ t: "L", p: actual });
        break;
      case "C": {
        const c1 = abs(v[0], v[1]);
        const c2 = abs(v[2], v[3]);
        actual = abs(v[4], v[5]);
        tramos.push({ t: "C", c1, c2, p: actual });
        previoC = c2;
        break;
      }
      case "S": {
        const c1: Punto = control ? [2 * actual[0] - control[0], 2 * actual[1] - control[1]] : actual;
        const c2 = abs(v[0], v[1]);
        actual = abs(v[2], v[3]);
        tramos.push({ t: "C", c1, c2, p: actual });
        previoC = c2;
        break;
      }
      case "Q": {
        const c = abs(v[0], v[1]);
        actual = abs(v[2], v[3]);
        tramos.push({ t: "Q", c, p: actual });
        previoQ = c;
        break;
      }
      case "T": {
        const c: Punto = controlQ ? [2 * actual[0] - controlQ[0], 2 * actual[1] - controlQ[1]] : actual;
        actual = abs(v[0], v[1]);
        tramos.push({ t: "Q", c, p: actual });
        previoQ = c;
        break;
      }
      case "A":
        actual = abs(v[5], v[6]);
        tramos.push({ t: "A", rx: v[0], ry: v[1], giro: v[2], grande: v[3], barrido: v[4], p: actual });
        break;
      case "Z":
        tramos.push({ t: "Z" });
        actual = inicio;
        break;
    }
    control = previoC;
    controlQ = previoQ;
  }
  return tramos;
}

const num = (n: number) => String(Math.round(n * 1000) / 1000);
const par = (p: Punto) => `${num(p[0])} ${num(p[1])}`;

function escribir(tramos: Tramo[]): string {
  return tramos
    .map((s) => {
      switch (s.t) {
        case "M":
        case "L":
          return `${s.t} ${par(s.p)}`;
        case "C":
          return `C ${par(s.c1)} ${par(s.c2)} ${par(s.p)}`;
        case "Q":
          return `Q ${par(s.c)} ${par(s.p)}`;
        case "A":
          return `A ${num(s.rx)} ${num(s.ry)} ${num(s.giro)} ${s.grande} ${s.barrido} ${par(s.p)}`;
        case "Z":
          return "Z";
      }
    })
    .join(" ");
}

/** Corta el trazo en sus subtrazos (cada uno empieza en un M). */
function partes(tramos: Tramo[]): Tramo[][] {
  const lista: Tramo[][] = [];
  for (const s of tramos) {
    if (s.t === "M" || !lista.length) lista.push([]);
    lista[lista.length - 1].push(s);
  }
  return lista;
}

export function getSubpaths(d: string): string[] {
  return partes(leer(d)).map(escribir);
}

// ---------------------------------------------------------------------------
// Arcos a curvas cúbicas (SVG 1.1, apéndice F.6: de puntos extremos a centro).

function arcoACubicas(desde: Punto, s: Extract<Tramo, { t: "A" }>): Extract<Tramo, { t: "C" }>[] {
  const [x1, y1] = desde;
  const [x2, y2] = s.p;
  let rx = Math.abs(s.rx);
  let ry = Math.abs(s.ry);
  if (!rx || !ry || (x1 === x2 && y1 === y2)) return [{ t: "C", c1: desde, c2: s.p, p: s.p }];
  const fi = (s.giro * Math.PI) / 180;
  const cos = Math.cos(fi);
  const sin = Math.sin(fi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const xp = cos * dx + sin * dy;
  const yp = -sin * dx + cos * dy;
  const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const signo = s.grande === s.barrido ? -1 : 1;
  const raiz = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp)));
  const cxp = signo * raiz * ((rx * yp) / ry);
  const cyp = signo * raiz * (-(ry * xp) / rx);
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const angulo = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = angulo(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
  let dt = angulo((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!s.barrido && dt > 0) dt -= 2 * Math.PI;
  if (s.barrido && dt < 0) dt += 2 * Math.PI;
  const piezas = Math.ceil(Math.abs(dt) / (Math.PI / 2));
  const paso = dt / piezas;
  const k = (4 / 3) * Math.tan(paso / 4);
  const punto = (t: number): Punto => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const derivada = (t: number): Punto => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  const curvas: Extract<Tramo, { t: "C" }>[] = [];
  for (let n = 0; n < piezas; n++) {
    const a = t1 + n * paso;
    const b = a + paso;
    const pa = punto(a);
    const pb = n === piezas - 1 ? s.p : punto(b);
    const da = derivada(a);
    const db = derivada(b);
    curvas.push({ t: "C", c1: [pa[0] + k * da[0], pa[1] + k * da[1]], c2: [pb[0] - k * db[0], pb[1] - k * db[1]], p: pb });
  }
  return curvas;
}

/** El mismo trazo solo con M, C y Z (las rectas y las cuadráticas pasan a cúbicas equivalentes). */
function aCubicas(tramos: Tramo[]): Tramo[] {
  const salida: Tramo[] = [];
  let actual: Punto = [0, 0];
  let inicio: Punto = [0, 0];
  for (const s of tramos) {
    if (s.t === "M") {
      salida.push(s);
      actual = inicio = s.p;
    } else if (s.t === "L") {
      salida.push({ t: "C", c1: actual, c2: s.p, p: s.p });
      actual = s.p;
    } else if (s.t === "Q") {
      const c1: Punto = [actual[0] + (2 / 3) * (s.c[0] - actual[0]), actual[1] + (2 / 3) * (s.c[1] - actual[1])];
      const c2: Punto = [s.p[0] + (2 / 3) * (s.c[0] - s.p[0]), s.p[1] + (2 / 3) * (s.c[1] - s.p[1])];
      salida.push({ t: "C", c1, c2, p: s.p });
      actual = s.p;
    } else if (s.t === "A") {
      salida.push(...arcoACubicas(actual, s));
      actual = s.p;
    } else if (s.t === "C") {
      salida.push(s);
      actual = s.p;
    } else {
      // El cierre como recta explícita, para que dos trazos se puedan mezclar tramo a tramo.
      if (actual[0] !== inicio[0] || actual[1] !== inicio[1]) salida.push({ t: "C", c1: actual, c2: inicio, p: inicio });
      salida.push(s);
      actual = inicio;
    }
  }
  return salida;
}

// ---------------------------------------------------------------------------

const bezier = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

/** Valores de t en (0, 1) donde una cúbica alcanza un extremo en un eje. */
function extremos(a: number, b: number, c: number, d: number): number[] {
  const A = -a + 3 * b - 3 * c + d;
  const B = 2 * (a - 2 * b + c);
  const C = b - a;
  if (Math.abs(A) < 1e-12) return Math.abs(B) < 1e-12 ? [] : [-C / B];
  const disc = B * B - 4 * A * C;
  if (disc < 0) return [];
  const r = Math.sqrt(disc);
  return [(-B + r) / (2 * A), (-B - r) / (2 * A)];
}

export type BoundingBox = { x1: number; y1: number; x2: number; y2: number; width: number; height: number; viewBox: string };

/** La caja que encierra el trazo, contando las panzas de las curvas (no solo sus puntos de control). */
export function getBoundingBox(d: string): BoundingBox {
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;
  const sumar = (x: number, y: number) => {
    x1 = Math.min(x1, x);
    y1 = Math.min(y1, y);
    x2 = Math.max(x2, x);
    y2 = Math.max(y2, y);
  };
  let actual: Punto = [0, 0];
  for (const s of aCubicas(leer(d))) {
    if (s.t === "Z") continue;
    if (s.t === "M") {
      actual = s.p;
      sumar(...s.p);
      continue;
    }
    if (s.t !== "C") continue;
    sumar(...s.p);
    for (const eje of [0, 1] as const) {
      for (const t of extremos(actual[eje], s.c1[eje], s.c2[eje], s.p[eje])) {
        if (t > 0 && t < 1) sumar(bezier(actual[0], s.c1[0], s.c2[0], s.p[0], t), bezier(actual[1], s.c1[1], s.c2[1], s.p[1], t));
      }
    }
    actual = s.p;
  }
  if (x1 === Infinity) x1 = y1 = x2 = y2 = 0;
  return { x1, y1, x2, y2, width: x2 - x1, height: y2 - y1, viewBox: `${x1} ${y1} ${x2 - x1} ${y2 - y1}` };
}

/** El mismo dibujo recorrido al revés (cada subtrazo, y el orden de los subtrazos). */
export function reversePath(d: string): string {
  const salida: Tramo[] = [];
  for (const parte of partes(leer(d)).reverse()) {
    if (parte[0].t !== "M") continue;
    const cerrado = parte[parte.length - 1].t === "Z";
    const tramos = parte.filter((s) => s.t !== "Z" && s.t !== "M");
    // Puntos de llegada de cada tramo, empezando por el M.
    const puntos: Punto[] = [parte[0].p];
    for (const s of tramos) if (s.t !== "Z" && s.t !== "M") puntos.push(s.p);
    salida.push({ t: "M", p: puntos[puntos.length - 1] });
    for (let i = tramos.length - 1; i >= 0; i--) {
      const s = tramos[i];
      const destino = puntos[i];
      if (s.t === "L") salida.push({ t: "L", p: destino });
      else if (s.t === "C") salida.push({ t: "C", c1: s.c2, c2: s.c1, p: destino });
      else if (s.t === "Q") salida.push({ t: "Q", c: s.c, p: destino });
      else if (s.t === "A") salida.push({ ...s, barrido: s.barrido ? 0 : 1, p: destino });
    }
    if (cerrado) salida.push({ t: "Z" });
  }
  return escribir(salida);
}

type Cubica = Extract<Tramo, { t: "C" }>;

/** Parte una cúbica en dos por la mitad (de Casteljau). */
function partir(desde: Punto, s: Cubica): [Cubica, Cubica] {
  const medio = (a: Punto, b: Punto): Punto => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ab = medio(desde, s.c1);
  const bc = medio(s.c1, s.c2);
  const cd = medio(s.c2, s.p);
  const abc = medio(ab, bc);
  const bcd = medio(bc, cd);
  const centro = medio(abc, bcd);
  return [
    { t: "C", c1: ab, c2: abc, p: centro },
    { t: "C", c1: bcd, c2: cd, p: s.p },
  ];
}

/** Un subtrazo como punto de partida, lista de cúbicas y si cierra. */
type Forma = { inicio: Punto; curvas: Cubica[]; cerrado: boolean };

function formas(d: string): Forma[] {
  return partes(aCubicas(leer(d)))
    .filter((parte) => parte[0].t === "M")
    .map((parte) => ({
      inicio: (parte[0] as Extract<Tramo, { t: "M" }>).p,
      curvas: parte.filter((s): s is Cubica => s.t === "C"),
      cerrado: parte[parte.length - 1].t === "Z",
    }));
}

/** Parte las curvas más largas hasta llegar a `cantidad`, sin cambiar el dibujo. */
function completar(forma: Forma, cantidad: number): Forma {
  const curvas = [...forma.curvas];
  if (!curvas.length) curvas.push({ t: "C", c1: forma.inicio, c2: forma.inicio, p: forma.inicio });
  while (curvas.length < cantidad) {
    let mayor = 0;
    let largoMayor = -1;
    let desde = forma.inicio;
    let desdeMayor = forma.inicio;
    curvas.forEach((c, i) => {
      const largo = Math.hypot(c.p[0] - desde[0], c.p[1] - desde[1]) + Math.hypot(c.c1[0] - desde[0], c.c1[1] - desde[1]);
      if (largo > largoMayor) {
        largoMayor = largo;
        mayor = i;
        desdeMayor = desde;
      }
      desde = c.p;
    });
    curvas.splice(mayor, 1, ...partir(desdeMayor, curvas[mayor]));
  }
  return { ...forma, curvas };
}

/**
 * Un trazo entre `a` (value 0) y `b` (value 1). Los dos pasan a curvas cúbicas y se igualan en cantidad de subtrazos y
 * de curvas partiendo las más largas, así que también mezcla trazos que no tienen la misma forma de escritura.
 */
export function interpolatePath(value: number, a: string, b: string): string {
  if (value <= 0) return a;
  if (value >= 1) return b;
  const fa = formas(a);
  const fb = formas(b);
  const total = Math.max(fa.length, fb.length);
  const relleno = (lista: Forma[]): Forma[] => {
    const ultima = lista[lista.length - 1] ?? { inicio: [0, 0] as Punto, curvas: [], cerrado: false };
    // Un subtrazo que falta nace como un punto donde termina el último.
    const punto = ultima.curvas.length ? ultima.curvas[ultima.curvas.length - 1].p : ultima.inicio;
    return [...lista, ...Array.from({ length: total - lista.length }, () => ({ inicio: punto, curvas: [], cerrado: ultima.cerrado }))];
  };
  const pa = relleno(fa);
  const pb = relleno(fb);
  const mezcla = (x: Punto, y: Punto): Punto => [x[0] + (y[0] - x[0]) * value, x[1] + (y[1] - x[1]) * value];
  const salida: Tramo[] = [];
  for (let i = 0; i < total; i++) {
    const n = Math.max(pa[i].curvas.length, pb[i].curvas.length, 1);
    const x = completar(pa[i], n);
    const y = completar(pb[i], n);
    salida.push({ t: "M", p: mezcla(x.inicio, y.inicio) });
    x.curvas.forEach((c, j) => {
      const o = y.curvas[j];
      salida.push({ t: "C", c1: mezcla(c.c1, o.c1), c2: mezcla(c.c2, o.c2), p: mezcla(c.p, o.p) });
    });
    if (x.cerrado || y.cerrado) salida.push({ t: "Z" });
  }
  return escribir(salida);
}
