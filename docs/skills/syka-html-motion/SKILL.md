---
name: syka-html-motion
description: Animar gráficos, títulos, tarjetas, cifras, listas, código o interfaces con HTML y GSAP dentro de una caja <html> de Syka, sincronizados con el playhead para que preview, captura y export coincidan. Usar cuando el motion necesite layout de CSS, texto por letras o palabras (SplitText), SVG dibujado, contadores, clip-path, blur o 3D, o cuando se porte un bloque de HyperFrames u otra librería web.
---

# Motion HTML + GSAP en Syka

## Contract

Una caja `<html>` dibuja HTML y CSS reales dentro del cuadro, y GSAP los anima. La línea de tiempo de GSAP **nunca corre sola**: se crea en pausa y en cada cuadro se la lleva al segundo exacto del playhead. Así el scrub, `capture`, `gate` y el export muestran el mismo cuadro para el mismo tiempo.

- **Un solo reloj.** Todo movimiento sale de `useGsap` (o de `useTicker`). Prohibido `autoplay`, `repeat: -1` sin seek, `setInterval`, `requestAnimationFrame`, `transition` de CSS o cualquier cosa que avance con el reloj de pared: se ve en la preview y no sale igual en el export.
- **Determinista.** `Math.random()` y `Date.now()` no deciden nada visible; usá `seeded(semilla)`.
- **Lo nativo se edita con el mouse.** Cortes, video, audio, subtítulos y zooms hechos con elementos nativos de Syka quedan editables a mano; por eso suelen convenir ahí. HTML + GSAP es para lo que necesita layout o tipografía web: títulos, tarjetas, cifras, listas, código, interfaces, diagramas. Lo de adentro de una caja `<html>` se edita por código, no arrastrando.
- **Partí de lo probado, no de cero.** Para una escena de IA (agente, chat, terminal), de interfaz, cifras, gráficos, logos, subtítulos animados o motion abstracto, hay cientos de bloques de la isla probados en Syka. Son material de referencia: leé el índice de su categoría (`file: "blocks/isla-ia.md"`, `isla-interfaz`, `isla-cifras`, `isla-graficos`, `isla-marca`, `isla-subtitulos`, `isla-motion`, `isla-producto`, `isla-fondos`), mirá el código de dos o tres y tomá de cada uno lo que sirva para armar tu pieza (sección `blocks`). Montar uno entero queda para cuando encaja tal cual.
- **La marca manda.** Sin una dirección propia del proyecto, aplicá `docs/brand/` (paleta, tipografía, tiempos y curvas). `EASE` de `examples/motion.tsx` ya trae esas curvas.
- **Licencias.** GSAP es gratis también para uso comercial, con todos sus plugins. Su licencia prohíbe usarlo en constructores visuales de animación sin código que compitan con Webflow; que el agente escriba código GSAP está permitido. Un bloque portado de otra fuente conserva su licencia y su crédito (ver Build, punto 5).

Leé sólo la fase necesaria. Las dependencias del índice son condicionales, nunca lecturas recursivas. Una corrección puntual reutiliza decisiones vigentes y su source, incluidos los bloques que el proyecto ya tiene; no repite brief, investigación ni consulta de producción nueva.

## Build

1. **Preparar el proyecto.** Si `node_modules/gsap` no existe en la carpeta del proyecto, corré `npm i gsap` ahí. Copiá `examples/motion.tsx` a `motion/motion.tsx` del proyecto (si ya existe, usalo tal cual).
2. **Un bloque por idea.** Cada bloque es un componente con su caja `<html>` y props `start` y `end`. Llamá a `useGsap(build, { offset: props.start })` y escribí la línea de tiempo desde 0. `blocks/titulo-letras.tsx` es el molde completo y `examples/ejemplo-index.tsx` muestra cómo se monta. Antes de escribir uno nuevo, mirá en Blocks (`sectionId: "blocks"`) los bloques propios y los de la isla que se le parecen, y partí de lo que tienen.
3. **Tipografías.** Pedí las disponibles con la herramienta `fonts`. Las incluidas en Syka (Geologica, Inter, Figtree, Montserrat…) se usan en el HTML por su nombre en `font-family`: Syka las carga sola, también al exportar. No hace falta montar textos nativos escondidos para cargarlas (fuera de cuadro, `gate` los marca como texto cortado).
4. **Animar.** Usá refs a los nodos y `tl.from` / `tl.to` / `tl.fromTo` con posiciones absolutas en segundos. `chars()` y `words()` parten texto con SplitText. Para cifras, animá un objeto y escribí el texto en `onUpdate` (formateá con `Intl.NumberFormat("es-AR")`). Cerrá cada bloque con su salida antes de `end`.
5. **Portar un bloque de HyperFrames u otra librería.** Reemplazá el registro global (`window.__timelines`) por `useGsap`, los selectores de documento (`document.querySelector`) por refs dentro de la caja, sus variables por props, y las fuentes o librerías por CDN por paquetes locales. Antes de copiar código, verificá la licencia: HyperFrames (Apache-2.0), anime.js, Motion, lottie-web, Magic UI y Animista se pueden portar con crédito; Uiverse y CodePen, pieza por pieza; Animate.css y Remotion sólo como referencia (los componentes de remocn son MIT y se portan con crédito: lo que queda como referencia es el runtime de Remotion); React Bits y Aceternity no. Anotá origen, licencia y cambios en un comentario al principio del bloque.

## Blocks

`blocks/catalog.json` lista los bloques listos: título por letras, frases, texto tipeado o descifrado, lower-third, anillo, barras, cifras, pasos, ventana de código, logo de puntos y cortina. Copiá el `.tsx` a `bloques/` del proyecto y usalo con sus props; `id`, `start` y `end` son obligatorios y `minDuration` es lo mínimo para que entre y salga. Cambiá textos, datos y colores por props. No inventes cifras para llenar un bloque de datos.

Los bloques con `origin: "hyperframes"` conservan su aviso en la cabecera: no lo borres al copiarlos. Si un bloque se usa en más de un video, mejorá el de la biblioteca en vez de copiar una variante.

**Bloques externos** (`file: "externos/…"`): piezas probadas de remocn y HyperFrames para producto y UI: un agente de IA trabajando, paleta de comandos, menú con puntero, cursor que hace clic, notificaciones, logos que entran, palabra que rota, cierre con punto, transiciones. Antes de dibujar una interfaz o una animación de esas a mano, mirá si hay una acá. Copiá a `bloques/` el `.tsx` del bloque y `externos/bloque-externo.tsx` (una vez por proyecto); se montan con `id`, `start`, `end`, `width` y `height` del cuadro, y todo lo demás va en `vars` (las variables de cada uno están en `props` del catálogo y en el comentario del archivo). Poné textos, colores y datos del proyecto: sus valores por defecto son de ejemplo y en inglés. `logo-enter` lleva los logos reales en `vars.logos` (JSON de `{ svg, bg }` con el SVG leído de la biblioteca; un `_light` es el logo oscuro para fondo claro, así que va con `bg` claro). Duran lo que dice `minDuration`; montados más tiempo, quedan quietos en su último cuadro. Para traer otro: `node scripts/import-motion-blocks.mjs <checkout de usemosio/blocks> <nombre>`, y verificalo con `capture` en varios momentos antes de sumarlo al catálogo: varios dibujan cuadros vacíos en el rasterizador de Syka.

**Bloques de la isla** (`isla: true`, `file: "remocn/…"`): componentes de React de remocn (MIT) que corren en una isla dentro de la caja `<html>`, llevada por el playhead. Hay agentes de IA y chats, terminales, interfaces, cifras y gráficos, logos, subtítulos, motion abstracto y transiciones.

- **Como referencia (lo habitual).** Antes de escribir una escena de esas, elegí en el índice de su categoría dos o tres bloques cercanos y leé su código: `syka_skills` con `file: "blocks/remocn/<id>.remocn.js"` (legible, no minificado; la función del componente tiene el layout, los tiempos en cuadros, las curvas y los detalles). Tomá de cada uno lo que le sirva a tu pieza (una estructura, un ritmo de entrada, una curva, un detalle de material) y armala con `useGsap` y los textos, datos y colores del proyecto: no copies una escena entera de uno solo, combiná. Para portar: el cuadro es `segundos x 30`; `interpolate(frame, [a, b], [x, y])` es un `tl.fromTo` de `(b - a) / 30` s en `a / 30`; `spring` es una curva con rebote (`back.out` o `elastic.out`); `Sequence from={n}` es la posición `n / 30` en la línea de tiempo. Anotá en SPEC (PIEZAS) de qué bloque tomaste qué.
- **Entero, cuando encaja tal cual.** Si un bloque ya es la escena (y toma tus textos y datos), montalo como dice abajo.

Para elegir, filtrá el catálogo por `category` (`ia`, `interfaz`, `datos`, `marca`, `subtitulos`, `motion`, `transicion`, `producto`) y elegí por `usarCuando` y `evitarCuando`. Cada categoría tiene un índice chico, `blocks/isla-<categoría>.md` (`syka_skills` con `file`), con id, qué es, qué hace, si toma tus textos y en qué formatos: empezá por ahí. El catálogo es grande: no lo leas entero; buscá su entrada por `id` (`"id": "remocn/agent-run"`) o pedí `syka_motion_knowledge` con la escena, que devuelve en `readyBlocks` los que mejor encajan.

- **Por dónde empezar** (para mirar o para montar). Agente de IA que trabaja: `agent-run` (planifica, llama herramientas y entrega), `chat-to-preview-layout` (la conversación cede el cuadro a lo que produjo), `claude-code`, `terminal-simulator`, `prompt-to-app`. Chat: `chat-flow`, `ai-answer-sources`. Motion abstracto: `bauhaus-build`, `mondrian-split`, `truchet-flip`, `isometric-build`, `phyllotaxis`, `string-art`, `flow-field` (fondo quieto). Interfaz: filtrá `interfaz` en el catálogo. Subtítulos animados (`subtitulos`, 31: `caption-karaoke`, `caption-word-pop`, `caption-highlight-box`, `caption-typewriter`, `caption-speaker` para diálogo…): van con las palabras reales del audio en `props.captions` (ver `uso` en su ficha). Fondos animados (`isla-fondos`, 39 degradados gsh): `fondo-gsh` los monta solos detrás de la escena, y los bloques con fondo gsh lo cambian con `props.ground`.

- **Copiar.** Todo lo de `needs`, con la misma estructura, a `bloques/remocn/` del proyecto: el `.tsx` del bloque, su `.remocn.js`, `isla-react.tsx` y la carpeta `isla/` (estos dos, una vez por proyecto), las `LICENSE-*.txt` y, si figura, `isla-gsh.tsx`. React viene con Syka: no instales nada.
- **Montar.** `<AgentRun id="agente" start={2} end={14} width={1920} height={1080} props={{ … }} />`. `id`, `start` y `end` son obligatorios; `width` y `height` son los del cuadro (por defecto 1920 x 1080: en vertical, pasalos). Dale al menos `minDuration`; montado más tiempo, queda quieto en su último cuadro. Usalo sólo en los lienzos de `formatos`: si dice solo `16:9`, en vertical no entra bien. `fondo` pone un color detrás; sin él, es transparente.
- **Props.** Van en `props`, tipadas en el `.tsx` (`AgentRunProps`) y nombradas en `props` del catálogo; lo que no pases usa el valor de ejemplo. Poné los textos, datos y colores del proyecto: los de ejemplo están en inglés (`textosDeEjemplo` dice cuáles) y `marcas` avisa qué marcas reales nombran.
- **Transiciones** (`kind: "transicion"`): van entre dos pasos de `SecuenciaReact` (en `isla-react.tsx`; `SecuenciaGsh` de `isla-gsh.tsx` si algún paso tiene fondo gsh): `pasos={[{ def: ADef }, { transicion: BDef }, { def: CDef }]}`, con los `…Def` que exporta cada `.tsx`.
- Revisalo con `capture` en entrada, reposo y salida como cualquier bloque.

## Rules

Comprobadas en el rasterizador de Syka (html-in-canvas, Chromium 152, el de Electron 44). Romperlas no da error: da cuadros vacíos o cortados, y una cierra la preview.

- **Sin `backface-visibility: hidden`.** Tampoco la utilidad `backface-hidden`. Junto con un `transform` 3D (`rotateX`, `rotateY`, `translateZ`, `translate3d`) dentro de un grupo que se funde, se escala o lleva `filter`, cierra el renderer: se cae la preview entera, no un cuadro. Para una tarjeta que se da vuelta, ocultá la cara de atrás con `opacity` o `visibility` según el ángulo.
- **La caja recorta.** Lo que se sale de los bordes de `<html>` no se ve. Dejá margen para el recorrido de cada entrada.
- **Medir después de las fuentes.** `offsetWidth` y SplitText miden con la tipografía cargada sólo si la línea de tiempo se arma después de `document.fonts.ready`. `useGsap` ya lo hace; no midas en el cuerpo del componente.
- **Duración explícita.** Una caja `<html>` sin `end` dura 16 s y desaparece sin aviso.
- **Sin `<video>`, `<audio>` ni `<canvas>` adentro.** Usá los elementos nativos de Syka al lado de la caja, o `<surface>`.
- **GSAP sin 3D.** `motion.tsx` fija `gsap.config({ force3D: false })`; no lo quites ni uses `force3D`, `translate3d`, `translateZ` o `will-change` en un nodo animado. No suman nada acá (la caja se dibuja como vectores, sin capas de GPU) y un `transform` 3D es uno de los dos ingredientes de la caída de la primera regla.
- **Una sola fuente de transform por nodo.** Si GSAP anima un nodo, movelo sólo con GSAP (`gsap.set` dentro de `onUpdate`); no escribas `style.transform` a mano en el mismo nodo.
- **Funciona bien:** un padre que se funde, se escala o se filtra con hijos que tienen su propio `transform` u opacidad (letras de SplitText, tarjetas, filas), `scale` en cualquier nivel, máscaras con `overflow:hidden`, `clip-path`, `mask-image`, `filter: blur`, 3D con `perspective`, SVG dibujado (DrawSVG), animaciones CSS `@keyframes` (el motor las alinea al playhead al capturar), capas nativas encima y debajo, y un `<group>` nativo con keyframes que mueve la caja entera.
- **Si un grupo entero desaparece o queda sólo la última capa**, el Electron es anterior al 44: hasta Chromium 150 el rasterizador dejaba afuera todo grupo con opacidad parcial, `filter`, máscara o `scale` cuyos hijos no entraran en una sola capa. No se arregla en el bloque (`clearProps`, fundir los hijos o tapar con una capa negra eran parches): se confirma con `node scripts/qa-html-paint-groups.mjs` y se actualiza Electron.

## Review

1. `check` de la escena: sin huecos ni nodos que no aparecen.
2. `capture` en los momentos de cada bloque: entrada a mitad de camino, reposo y salida a mitad de camino. Buscá cajas vacías durante un fundido, contenido cortado en los bordes y texto con la tipografía de reemplazo.
3. Si una cifra o una posición depende del tiempo, capturá dos momentos y comprobá que el valor coincide con la curva.
4. Exportá sólo si la persona lo pide.
