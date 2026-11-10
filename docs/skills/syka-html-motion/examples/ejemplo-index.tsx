/*
 * index.tsx de ejemplo: una escena con un bloque HTML + GSAP.
 * Estructura del proyecto:
 *   index.tsx
 *   motion/motion.tsx      (copia de examples/motion.tsx)
 *   bloques/titulo-letras.tsx  (copia de blocks/titulo-letras.tsx)
 *   node_modules/gsap      (`npm i gsap` en la carpeta del proyecto)
 */

import TituloLetras from "./bloques/titulo-letras";
import { Fuentes } from "./motion/motion";

const DURACION = 4;

export default function Project() {
  return (
    <stage background="#0b0b0b" camera={[0.42, 0, 0, 0.42, 60, 60]}>
      <scene name="Título" width={1920} height={1080} fill="#000000" active>
        <Fuentes family="Geologica" weights={[400, 600]} end={DURACION} />
        <TituloLetras id="tituloHtml" start={0} end={DURACION} titulo="Motion en Syka" bajada="HTML y GSAP, movidos por el playhead" />
      </scene>
    </stage>
  );
}
