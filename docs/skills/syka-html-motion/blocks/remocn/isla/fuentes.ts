/*
 * Tipografías de los componentes de remocn dentro de Syka.
 *
 * Los componentes piden cada familia con `loadFont()` de un cargador de Google Fonts. Syka trabaja sin red y con
 * sus propias fuentes: cada pedido devuelve la misma familia si Syka la trae, o la que la reemplaza, y anota cuáles se
 * usaron. Quien carga los archivos es isla-react.tsx (un <text> nativo invisible, como hace `Fuentes`).
 *
 * INCLUIDAS tiene que coincidir con WebFonts de packages/runtime/src/fonts/fixtures.ts. Para sumar una familia:
 * incluirla ahí con su licencia y agregarla acá.
 */

/** Familias que Syka trae y se usan con su propio nombre. */
export const INCLUIDAS = new Set([
  "Inter", "Figtree", "Geologica", "Instrument Serif", "Montserrat", "Archivo Black", "Bangers", "Chewy", "Nunito", "Urbanist",
  "Source Code Pro", "Manrope", "Geist", "Geist Mono", "Instrument Sans", "Bricolage Grotesque", "Hanken Grotesk", "Onest",
  "Space Grotesk", "JetBrains Mono", "Sora",
]);

const SANS = "Inter";
const SERIF = "Instrument Serif";
const MONO = "Geist Mono";

/** Reemplazos elegidos a mano; lo que no está acá cae en SANS, SERIF o MONO según el nombre. */
const REEMPLAZOS: Record<string, string> = {
  "Inter Tight": "Inter",
  "IBM Plex Mono": "JetBrains Mono",
  "Fira Code": "JetBrains Mono",
  "Roboto Mono": "Geist Mono",
  "DM Mono": "Geist Mono",
  "DM Sans": "Figtree",
  "Plus Jakarta Sans": "Figtree",
  "Schibsted Grotesk": "Geologica",
  Unbounded: "Geologica",
  Anton: "Archivo Black",
  "Barlow Condensed": "Archivo Black",
  Oswald: "Archivo Black",
  "Big Shoulders": "Archivo Black",
};

const usadas = new Map<string, string>();

/** "InstrumentSerif" (nombre del módulo) a "Instrument Serif" (nombre de la familia). */
const conEspacios = (nombre: string) => nombre.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");

export function familiaDeSyka(pedida: string): string {
  const nombre = conEspacios(pedida);
  if (INCLUIDAS.has(nombre)) return nombre;
  if (REEMPLAZOS[nombre]) return REEMPLAZOS[nombre];
  if (/mono|code/i.test(nombre)) return MONO;
  if (/serif|fraunces|newsreader|playfair|gloock|bitter/i.test(nombre) && !/sans/i.test(nombre)) return SERIF;
  return SANS;
}

export type FuenteCargada = { fontFamily: string; fonts: Record<string, never>; unicodeRanges: Record<string, never>; waitUntilDone: () => Promise<void> };

/** Lo que devuelve `loadFont()` en un componente: la familia a usar en `fontFamily`. */
export function cargarFuente(pedida: string, _estilo?: string, _opciones?: unknown): FuenteCargada {
  const familia = familiaDeSyka(pedida);
  usadas.set(conEspacios(pedida), familia);
  return { fontFamily: familia, fonts: {}, unicodeRanges: {}, waitUntilDone: () => document.fonts.ready.then(() => {}) };
}

/** Pedidas hasta ahora y con qué se reemplazaron (para diagnóstico). */
export const fuentesUsadas = (): Record<string, string> => Object.fromEntries(usadas);
