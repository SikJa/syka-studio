# Integración de remocn en Syka Studio

Plan y resultado de la prueba de concepto. 14/11/2026.

Fuentes: `github.com/Remocn/remocn` (MIT, commit `1d15141`) y `github.com/Remocn/remocn-studio` (MIT), clonados en
`E:\Syka Studio\Desarrollo\references\`. Relevamiento previo: `remocn-relevamiento.md` en las notas compartidas.

## 1. Estado

| Qué | Estado |
|---|---|
| Shim propio de Remotion (sin código ni paquetes de Remotion) | Escrito. Cubre lo que usa el 77 % de la primera tanda |
| Isla React dentro de la caja `<html>`, llevada por el playhead | Escrita y funcionando |
| Importador con filtros de licencia, de cobertura y de determinismo | Escrito. 487 de 631 componentes de la primera tanda pasan el filtro |
| Prueba con 3 componentes (UI, números, transición) | Hecha y verificada con `capture` y `gate` |
| Segunda fuente: snapcn (61 componentes de demo de producto, MIT) | El mismo importador la lee. 46 de 61 pasan el filtro; 8 probados (sección 14) |
| lottie-web (animaciones de After Effects, MIT) | Probado con un archivo mínimo: funciona llevado por el playhead (sección 14) |
| Etapa 1 (tipografías, React incluido, endurecer) | Hecha el 15/11/2026, sin commitear (sección 15). Falta la comparación con Remotion, que quedó para después |
| Galería, Director, captions, shaders | Sin empezar: diseño en este documento |

Lo que la prueba no cubre está en la sección 3.4. Nada se commiteó ni se instaló.

## 2. Decisiones de base (ya tomadas)

1. Cero Remotion: ningún paquete `remotion` ni `@remotion/*` entra a Syka. Shim propio, escrito desde cero.
2. Primera tanda: Product Scenes, UI, UI Blocks, AI, Logo Stings, Numbers, Transitions y Typography. Captions en la
   segunda, conectado a los subtítulos nativos. Shaders y filtros después del bug del rasterizador y de definir canvas.
3. Galería en la biblioteca con preview y categorías, y metadata para el agente (use, avoid, length, vibe).
4. "Director": sección propia para armar el prompt de motion.
5. Remocn Studio como fuente de ideas y skills portables con crédito, no como fork.
6. MCP hosteado de remocn: opcional (recomendación en la sección 9).

## 3. Prueba de concepto

Proyecto: `E:\Syka Studio\Pruebas\remocn-isla` (abierto en Syka Dev). Scripts de QA en su carpeta `qa/`.

### 3.1 Qué corre

| Escena | Componente de remocn | Formato | Resultado |
|---|---|---|---|
| `ui` | AI Prompt Flow (UI): el prompt se tipea, el botón carga, aparece el esqueleto, entra la respuesta y un aviso | 1280 x 720 | `gate` pasa sin avisos (48 cuadros). 12 tiempos mirados |
| `numeros` | Growth Line (Numbers): curva de crecimiento con hitos y cifra final | 1920 x 1080 (lienzo escalado 1,5) | 15 tiempos mirados, todos dibujados. `gate` avisa "casi nada en pantalla" en dos tramos: es el diseño (una línea fina sobre fondo oscuro), no una falla |
| `transicion` | Push Through (Transitions) entre dos tarjetas | 1280 x 720 | `gate` pasa sin avisos (24 cuadros). 12 tiempos mirados |
| `secuencia` | Los tres en una sola caja: UI, transición, números | 1920 x 1080 | Funciona, salvo 0,4 s sin dibujar al empezar la transición (bug del rasterizador, 3.3) |
| `vertical` | Growth Line | 1080 x 1920 | No sirve todavía: sin dibujar hasta los 4 s y el diseño no se adapta al formato |
| `repro` | Benchmark Race (Numbers) | 1280 x 720 | Caso de reproducción del bug: sin dibujar de 0 a 3,4 s |

Los tres componentes corren con el código de remocn tal cual (empaquetado, sin tocar su lógica), con textos puestos
por props desde el proyecto.

### 3.2 Qué confirma

- **El enfoque funciona.** Un árbol de React montado dentro de la caja `<html>` y vuelto a dibujar de forma
  sincrónica (`flushSync`) en cada cambio del playhead da el mismo cuadro para el mismo tiempo en `capture` y `gate`.
- **El shim alcanza.** `interpolate`, `Easing`, `spring`, `useCurrentFrame`, `useVideoConfig`, `AbsoluteFill`,
  `Sequence` y un `TransitionSeries` propio bastan para los tres casos, incluida una transición entre dos componentes
  empaquetados por separado.
- **Las dependencias transitivas se resuelven.** AI Prompt Flow arrastra 16 archivos del registro (botón, input,
  esqueleto, aviso, tema, colores con `culori`); el importador los junta en un solo archivo.
- **El lienzo se puede escalar** con `zoom` de CSS sin perder nitidez (1280 x 720 a 1920 x 1080).

### 3.3 Hallazgos sobre el bug del rasterizador (tarea aparte)

**Resuelto el 15/11/2026 (tarea R).** Lo que sigue en esta sección es lo medido antes, con Electron 43; queda como registro.

- **Causa.** Bug de Chromium 150 (Electron 43), no de Syka ni de los bloques: el registro de pintado de una caja `<html>`
  sale de una sola capa del compositor, y todo grupo anidado con opacidad parcial, `filter`, máscara o `scale` puro cuyos
  hijos no entran en una capa queda afuera. Por eso el `scale` era el disparador y con `zoom` no fallaba. Chromium lo
  arregló en 151.0.7875 (issues 519251256 y 522872457).
- **Arreglo.** Electron 44.11.3 (Chromium 152), en el árbol de trabajo y sin commitear, más un cambio en el canvas del
  editor (`apps/web/src/engine/canvas.tsx`, sin `backface-visibility: hidden`: con Chromium 152 ese estilo tiraba el
  renderer con contenido 3D dentro de un grupo que se funde o escala).
- **Medición** con `qa/medir.mjs` nuevo, que compara cada cuadro contra una referencia y distingue vacío, parcial y
  "vacío también en la referencia" (el estado del componente). 31 componentes en 16:9 y en 1080 x 1920 más 6 escenas,
  68 objetivos y 1.646 cuadros: en Electron 43, 103 cuadros vacíos y 130 parciales (19 objetivos con fallas); en
  Electron 44, 0 vacíos y 0 parciales, igual que Electron 45. La falla parcial que el medidor viejo no veía existía:
  countdown, share-donut y, en vertical, growth-line, radial-bars y share-donut.
- **Los 9 bloques excluidos** (usemosio/blocks, en vertical y horizontal, 454 cuadros): 336 vacíos en Electron 43, 0 en
  Electron 44. rolling-number no fallaba: dibuja tinta oscura sobre fondo transparente.
- **Reproducción en el editor** (`qa/reproducir.mjs`, 5 escenas, incluido vertical): 0 cuadros vacíos y 0 distintos de
  la captura en Electron 44; en Electron 43, Benchmark Race sale vacío en 101 de 174 cuadros dibujados.
- **Regla nueva** en la skill: sin `backface-visibility: hidden` dentro de la caja. El importador debería rechazar o
  avisar los componentes que lo usan (hoy no lo hace).
- **Sigue pendiente:** command-menu, dialog y toast de remocn no muestran nada con sus props por defecto (también en la
  referencia: es su estado, esperan `steps`), y el diseño de growth-line no se adapta solo al formato vertical.
- Prueba del motor: `node scripts/qa-html-paint-groups.mjs` (7 casos; fallan los 7 en Electron 43, pasan en 44).

Lo que se midió acá sirve de entrada para esa tarea:

1. **La regla escrita en la skill no alcanza para explicarlo.** De 36 combinaciones estáticas de opacidad,
   `transform`, `scale`, `filter`, máscara y SVG dentro de una caja `<html>` (incluido "padre con opacidad parcial e
   hijo con transform"), 35 dibujan bien y una quedó dudosa (la caja dibuja, pero un texto con opacidad baja no se
   ve). Están en `lab.tsx` del proyecto de prueba.
2. **Lo que sí lo dispara, tres veces:** un antepasado con `scale` distinto de 1 sobre un subárbol complejo.
   - Benchmark Race: el grupo de carriles lleva `transform: scale(1.04)` que baja a 1 en el cuadro 102. Sin dibujar
     de 0 a 3,4 s y bien desde ahí. Con ese `scale` apagado dibuja todo (`dbg.tsx`, variante `noScale`).
   - Push Through sobre la escena de UI: sin dibujar mientras la escena que sale tiene `scale` (0,4 s). Sobre dos
     tarjetas simples, la misma transición dibuja entera.
   - Growth Line en un lienzo alto (1280 x 2276): sin dibujar mientras la cámara del componente escala el gráfico.
3. **La caja de la isla no puede escalar con `transform`.** Con `transform: scale` en el envoltorio fallaba todo lo
   escalado; con `zoom` no. Quedó en `zoom`.
4. **La falla a veces es parcial:** se dibuja solo la última capa (el grano o la viñeta) y falta el resto. Un
   detector de "caja vacía" no la ve; hay que comparar contra lo esperado.
5. **Medición sobre 23 componentes** a tamaño nativo, un cuadro cada 0,2 s (544 cuadros, `qa/medir.mjs`, fondo
   magenta para distinguir "no dibujó" de "dibujó poco"):
   - 15 dibujan todos los cuadros: ai-prompt-flow, tabs, compact-stat, countdown, growth-line, radial-bars,
     row-count, share-donut, slim-count, spring-bars, push-through, iris-wipe, lens-zoom, whip-pan, zoom-blur.
   - 4 tienen tramos sin dibujar: benchmark-race (0 a 3,2 s), timer-duel (0 a 0,6 y 3,6 a 5,6 s), venetian-blinds
     (0,6 a 1,0 s) y stat-sequence (un cuadro).
   - 3 primitivas de UI (command-menu, dialog, toast) no muestran nada con sus props por defecto. Son componentes
     "state-driven" que esperan `steps`; no verifiqué si con `steps` dibujan.
   - animated-bar-chart: un cuadro vacío en t = 0, que es su estado inicial.
   - Reserva: esta medición no detecta la falla parcial del punto 4. share-donut pasó la medición, pero en una hoja
     anterior se veía sin contenido desde 1,2 s; queda sin confirmar.

Lectura: hoy, cerca de dos tercios de lo importable dibuja entero a tamaño nativo. Las transiciones sobre contenido
real y los formatos no nativos son lo más expuesto al bug.

### 3.4 Qué no se verificó

- **Reproducción en vivo.** Todo se verificó con `capture` y `gate` (lo que dibuja un export). No grabé la preview
  reproduciendo cuadro por cuadro, que es lo que destapó el bug de capas de GSAP. Pendiente para la etapa 1.
- **Fidelidad contra Remotion.** No comparé lado a lado con el render original. El resorte usa la solución cerrada
  del oscilador amortiguado y debería coincidir; `random(seed)` es propio y da otros valores para la misma semilla
  (sigue siendo determinista).
- **Rendimiento.** No medí el costo de volver a dibujar el árbol de React por cuadro.
- **Export real** a video: no se corrió.
- **Imágenes** dentro de la isla (`Img`, `staticFile`): implementadas, sin probar.

## 4. Arquitectura

```
proyecto/
  index.tsx                       Solid, como siempre
  bloques/remocn/
    isla-react.tsx                adaptador Solid: caja <html> + raíz de React + playhead
    isla/cuadros.ts               reemplazo de `remotion`
    isla/transiciones.ts          reemplazo de `@remotion/transitions`
    isla/trazos.ts                reemplazo de `@remotion/paths` (parcial)
    isla/fuentes.ts               reemplazo de `@remotion/google-fonts/*`
    <nombre>.remocn.js            el componente de remocn empaquetado (generado)
    <nombre>.tsx                  envoltorio Solid con su definición (generado)
    LICENSE-remocn.txt
  node_modules/react, react-dom   (más `culori` si el componente lo pide)
```

En el repo, todo vive en `docs/skills/syka-html-motion/blocks/remocn/`.

### 4.1 Shim (`isla/`)

Escrito desde la documentación pública de la API y desde las fórmulas; no contiene código de Remotion.

| Módulo | Exporta | Notas |
|---|---|---|
| `cuadros.ts` | `useCurrentFrame`, `useVideoConfig`, `interpolate`, `interpolateColors`, `Easing`, `spring`, `measureSpring`, `random`, `AbsoluteFill`, `Sequence`, `Series`, `Loop`, `Freeze`, `Img`, `staticFile`, `delayRender`, `continueRender`, `useDelayRender`, `getRemotionEnvironment`, `Lienzo` | `delayRender` se conecta con `hold` del ticker de Syka: captura y export esperan |
| `transiciones.ts` | `TransitionSeries`, `linearTiming`, `springTiming`, `fade` y los tipos de una presentación | Las transiciones de remocn solo importan tipos de `@remotion/transitions`: lo que hace falta es quien las hospede |
| `trazos.ts` | `getLength`, `getPointAtLength`, `getTangentAtLength`, `evolvePath` | Con `SVGPathElement` del navegador. Faltan `getSubpaths`, `getBoundingBox`, `warpPath`, `interpolatePath`, `reversePath` |
| `fuentes.ts` | `cargarFuente`, `familiaDeSyka` | Cada `loadFont()` devuelve la familia de Syka que reemplaza a la pedida |

Uso real de la API en los 940 ítems del registro (script `qa/survey.mjs`): `interpolate` 756, `Easing` 733,
`useCurrentFrame` 694, `useVideoConfig` 660, `AbsoluteFill` 596, `spring` 247, `delayRender` 206,
`interpolateColors` 88, `Img` 76, `random` 60, `staticFile` 41, `@remotion/transitions` 43 (casi todo tipos),
`@remotion/paths` 19, `Sequence` 8. La superficie es chica.

Fuera del shim a propósito: `Audio`/`Video` (van como elementos nativos de Syka), `Interactive`, `motion`,
`isHtmlInCanvasSupported` (transiciones sobre canvas), `@remotion/captions` (segunda tanda).

Decisiones:

- **Cuadros enteros a 30 por segundo**, que es como se escribió cada componente (tiempos en cuadros fijos). En una
  escena de 60 cuadros por segundo la animación avanza de a dos. La opción `suave` da cuadros con decimales; hay
  que probarla por componente porque algunos indexan arreglos con el cuadro. Propuesta para la etapa 1: que el
  importador detecte esos casos y active `suave` en el resto.
- **Tipografías.** Syka trae 8 familias y ninguna monoespaciada; remocn pide sobre todo Manrope (139), Geist Mono
  (95), Geist (83), Instrument Serif (75), Instrument Sans (39), Bricolage Grotesque (36) y Hanken Grotesk (32). Hoy
  se reemplazan (Geist por Inter, Manrope por Figtree, las mono por Consolas del sistema). Ver decisión 3.

### 4.2 Isla (`isla-react.tsx`)

- `IslaReact`: un componente. `SecuenciaReact`: varios seguidos con transiciones (`pasos`). `MuestraTransicion`:
  una transición entre dos tarjetas, para verla.
- Monta la raíz de React después de `document.fonts.ready` y le pasa ese trabajo a `hold`. Si una fuente termina de
  cargar más tarde, vuelve a montar para que los componentes midan el texto con la tipografía real.
- En cada cambio de `time()` calcula el cuadro y dibuja con `flushSync`. Sin reloj propio.
- Escala el lienzo con `zoom`; nunca con `transform` (3.3).
- Un límite de errores por isla: si un componente rompe, su caja queda vacía, el error va a la consola con su
  nombre y el resto de la escena sigue.
- Las familias de Syka se cargan solas por su nombre en el HTML (antes hacía falta un `<text>` nativo invisible dentro del cuadro; fuera de cuadro, `gate` lo marca
  como texto cortado).

Por qué React y no Preact: fidelidad. Los componentes usan hooks, contexto, `useId` y `useLayoutEffect` tal como
los entrega React, y `flushSync` es la vía oficial para dibujar sincrónico. El costo es el peso: React y react-dom
entran al paquete del proyecto.

Por qué empaquetar a `.js`: los archivos del proyecto pasan por la transformación de JSX de Solid. El importador
entrega el componente ya compilado (JSX de React resuelto), y ese archivo pasa por Syka sin cambios. Así la prueba
no tocó el compilador de proyectos. Mejora posible: que `apps/desktop/src/projects.ts` trate como React los
archivos con `@jsxImportSource react`, y entonces el componente queda como TSX editable.

### 4.3 Transiciones

`SecuenciaReact` cubre la transición entre dos componentes de la isla. Falta definir la transición entre dos
escenas nativas de Syka (video, texto nativo): una presentación de remocn necesita envolver a las dos escenas como
HTML. Caminos, de menor a mayor costo:

1. Transiciones "de tapa" (un barrido de formas que cubre y descubre): una isla encima del corte nativo. Sirve hoy
   para las que no deforman el contenido.
2. Un cuadro de cada lado como imagen dentro de la isla (el último de la que sale, el primero de la que entra).
3. Traducir la presentación a propiedades nativas del `<group>`: solo para las más simples.

## 5. Importador (`scripts/import-remocn.mjs`)

```
node scripts/import-remocn.mjs <checkout de remocn> <nombre> [...]        importar
node scripts/import-remocn.mjs <checkout de remocn> --check [sección]     informe sin escribir
node scripts/import-remocn.mjs <checkout de remocn> --out <carpeta> ...   a un proyecto de prueba
```

Qué hace: arma el mapa del registro, empaqueta con esbuild la entrada y sus dependencias del registro, apunta
`remotion`, `@remotion/transitions`, `@remotion/paths` y los cargadores de fuentes al shim, deja `react` afuera, y
escribe el `.remocn.js`, el envoltorio `.tsx`, `importados.json` y la licencia.

Rechaza, con el motivo: un nombre que el shim no exporta, cualquier otro paquete `remotion`, un paquete fuera de
la lista permitida (hoy solo `culori`), `<canvas>` o WebGL, temporizadores, reloj de pared, `Math.random`, medios
y código o datos remotos.

Resultado de `--check` sobre la primera tanda:

| Sección | Pasan | Total | Motivo principal del resto |
|---|---|---|---|
| Typography | 238 | 256 | 15 con fondo gsh (WebGL), 3 con opentype.js |
| Numbers | 119 | 124 | 4 con fondo gsh, 1 con `reversePath` |
| UI | 41 | 42 | 1 con medios |
| Logo Stings | 33 | 45 | 7 con fondo gsh, 5 con funciones de paths que faltan |
| Transitions | 33 | 59 | 11 con fondo gsh, 8 con shaders de Paper, 5 sobre canvas |
| Product Scenes | 9 | 66 | 57 con fondo gsh |
| UI Blocks | 9 | 33 | 21 con fondo gsh, 2 con `motion` |
| AI | 5 | 6 | 1 con medios |
| **Total** | **487** | **631** | |

"Pasa" quiere decir que el filtro estático no encontró nada prohibido; no que dibuje bien (3.3).

El fondo gsh es un degradado animado en WebGL que usan 135 componentes como telón, entre ellos 57 de las 66
Product Scenes. Es la traba más cara de la primera tanda. Ver decisión 5.

Falta en el importador: leer los controles de `config.ts` (valores por defecto, rangos y medidas) evaluando el
archivo en vez de buscarlos con expresiones regulares; traducir los textos de ejemplo; un parche por componente
como el `PATCHES` del importador de bloques HTML.

## 6. Catálogo y galería

**Catálogo offline.** Las páginas `content/docs/<sección>/<nombre>.mdx` del repo traen todo `useWhen` y
`avoidWhen` (el `llms-components.txt` publicado solo trae el primero de cada uno), más `vibe`, `length` y la
descripción. `importados.json` ya guarda eso por componente, con props, fuentes, paquetes y origen. Para el agente
se suma a `blocks/catalog.json` con `origin: "remocn"` y estos campos nuevos:

- `use` y `avoid`: cuándo sí y cuándo no (el "avoid" casi siempre nombra la alternativa).
- `seconds` y `mode` (`state-driven`, `sustained`, `transcript-driven`).
- `vibe` (clean, premium, tech, data, playful, paper, social).
- `verificado`: fecha, formatos probados y resultado de la medición de cuadros. Sin verificar no entra al catálogo.
- `formatos`: en cuáles se probó (16:9, 9:16, 1:1).

**Galería en la biblioteca.** Una pestaña "Motion" en la biblioteca de Syka:

- Tarjeta por bloque con preview en loop (video corto generado con `export` al verificar, no un render en vivo),
  título, duración y vibe.
- Filtros por uso, que es como piensa la persona: YouTube largo, shorts, producto, lanzamiento, datos, títulos,
  transiciones, logos. Se derivan de la sección y de `use`; no hace falta clasificar a mano los 487.
- Al elegir: copia el bloque al proyecto (isla, shim y dependencias incluidas) y lo monta en la escena activa con
  sus props a la vista. El agente usa el mismo camino por herramienta.
- Las props editables salen de los controles de `config.ts` (texto, color, número con rango, lista).

## 7. Director

Sección propia de Syka que ayuda a armar el prompt de motion. Sale como documento del proyecto (`00 Plan/`), no
como otro formulario obligatorio.

Campos, en este orden:

1. **Inputs**: qué hay de verdad para mostrar. Capturas o grabación del producto, logos (de la biblioteca), cifras
   con su fuente, textos. La prueba de remocn lo dice sin vueltas: sin interfaz, logos o cifras reales, el catálogo
   elige solo componentes de texto y sale peor que sin skill. El Director tiene que avisar cuando falta esto.
2. **Referencias**: una principal, con un pasaje señalado (qué lo dispara, adónde va la mirada, qué deja).
3. **Estilo**: paleta, tipografías, tono; lo que ya da el brand kit.
4. **Prohibidos**: los de fábrica de `syka-oficio`, los de la persona y los de la pieza.
5. **Estructura al beat**: BPM, cuadros por beat y un renglón por plano.
6. **Build**: qué bloque del catálogo cubre cada plano y qué se escribe a mano (y por qué no había bloque).
7. **Gotchas**: los del rasterizador y los del formato.

Base: los 9 arquetipos de remocn (product demo, changelog, feature announcement, OSS showcase, CLI demo,
testimonial reel, year in review, pricing reveal, logo bumper), portados con crédito como plantillas de estructura
dentro de las recetas de Syka. El modelo tiene que poder escribir el mismo documento solo: el Director es la
interfaz de un formato que ya usa el agente (el SPEC de `syka-oficio`), no un sistema paralelo.

## 8. Qué tomar de Remocn Studio

Todo con crédito y reescrito para Syka. Nada de esto se probó todavía.

| Prioridad | Qué | Dónde está | Encaje en Syka |
|---|---|---|---|
| 1 | Contrato de movimiento: cada secuencia publica sus tiempos (inicio, asentado, salida, fin, cuánto se lee) y un verificador los contrasta con los cuadros | `templates/remotion/src/lib/studio-motion-v2/`, `sidecar/preview/motion-contract.ts` | Complementa a `gate`, que hoy no sabe qué debería pasar. La matemática de tiempos es TypeScript puro |
| 2 | Reglas y umbrales del design check: contraste 3:1 y 4,5:1, tiempo de lectura, persistencia antes de dar error, ritmo monótono, cuadros congelados, zonas seguras por red | `openspec/specs/agent/design-check/spec.md`, `sidecar/preview/readiness-analysis.ts` | Sumar a `gate` las que falten |
| 3 | Skill `motion-design`: dirección, puesta, tiempos, continuidad, cámara, antipatrones | `agent/skills/motion-design/` | Contrastar con `syka-oficio` y sumar lo que no esté. Dejar afuera los 4 archivos atados a Remotion |
| 4 | Arquetipos como plantillas de storyboard | `agent/skills/remocn/references/archetypes/` | Base del Director |
| 5 | Etapas con objetivo, qué preguntar, cuándo está hecho y qué deja, y una revisión que el estudio vuelve a validar | `shared/pipeline.ts` | Syka ya tiene recetas y `gate`; tomar la forma de la etapa y la revalidación |
| 6 | Snapshot: recorte del cuadro como adjunto del chat. Inspect: clic en el elemento, cambiar el valor y escribirlo en el código | `openspec/specs/preview/` | Syka ya tiene notas visuales; comparar |
| 7 | Método del corpus: medir videos de lanzamiento (duración de escenas, cortes al beat, cuánto se mueve) y sacar reglas | `scripts/rule-mining/`, `reference-corpus/product-launch/` | Dato que ya sirve: mediana de escena 1,33 s, 36 % de las escenas dura menos de 1 s |
| 8 | Evaluación a ciegas con conteo de correcciones | `evals/generation/` | Syka ya hace pruebas a ciegas; sumar el conteo de correcciones |

No tomar: `agent/skills/remotion-best-practices` y `remotion-interactivity` (copiadas de `remotion-dev/skills`, sin
archivo de licencia) y `agent-patterns` (una guía de Effect Schema, sin relación con video).

## 9. MCP hosteado de remocn

Recomendación: **no usarlo dentro del producto**. Alcanza con el catálogo offline.

- El repo trae más metadata que el MCP (todas las notas de uso, los controles, el código).
- Sus herramientas arman planes e instrucciones de instalación para Remotion, que acá no aplica.
- Syka funciona sin red; el catálogo no puede depender de un servicio de terceros ni mandarle los pedidos de la
  persona.
- Lo que sí sirve es seguir el repo: el importador lee el checkout, y un `git pull` más `--check` dice qué
  componentes nuevos entran.

## 10. Etapas

Las estimaciones son días de trabajo de una sesión como esta y suponen que cada etapa cierra con verificación.

| Etapa | Qué | Estimación | Depende de |
|---|---|---|---|
| 0 | Shim, isla, importador y prueba con 3 componentes | Hecha | |
| 1 | Endurecer: verificación en reproducción, costo por cuadro, cuadros con decimales, funciones de paths que faltan, controles desde `config.ts`, imágenes; más tipografías y React incluido en Syka | Hecha el 15/11/2026 (sección 15). La comparación con el render original pasó a después | |
| 1b | Que el editor redibuje solo las cajas de la escena que se ve (hoy el playhead llega a todas) | 1 día | Toca el reconciler o el motor |
| R | Bug del rasterizador (tarea aparte) | Hecha el 15/11/2026: era Chromium 150; se arregla con Electron 44 (falta aprobar la subida) | Destrababa cerca de un tercio de lo importable, las transiciones sobre contenido real y los formatos no nativos |
| 2 | Primera tanda: importar los 487, medir cada uno en 16:9 con `qa/medir.mjs` mejorado (que detecte la falla parcial), dejar entrar solo los que dibujan entero, generar previews | 3 a 5 días | 1; mejor después de R |
| 3 | Catálogo unificado y galería en la biblioteca | 4 a 6 días | 2 |
| 4 | Director: formato, arquetipos portados, pantalla y skill | 5 a 8 días | 3 para la parte de Build |
| 5 | Fondos gsh: unos 115 componentes más de la primera tanda | 1 día con fondo liso; sin estimar con el degradado real | Decisión 5 |
| 6 | Captions de remocn sobre los subtítulos nativos (31 componentes) | 3 a 4 días | 1 |
| 7 | Vertical y cuadrado: qué componentes se adaptan, cuáles necesitan variante | 2 a 3 días | R |
| 8 | Shaders y filtros (69 componentes) | Sin estimar | R y la definición de canvas (`<surface>`) |
| 9 | Contrato de movimiento y reglas nuevas de `gate` | 4 a 6 días | Independiente |
| 10 | snapcn: importar los 46 que pasan, medirlos y sumarlos al catálogo; `cn` y `class-variance-authority` para 5 más | 1 a 2 días | Va junto con la etapa 2 |
| 11 | Marcos de dispositivo de snapcn (7): puente entre su `OffthreadVideo` y el video nativo de Syka | 2 a 3 días | Definir el puente |
| 12 | Bloque Lottie: componente de la librería, prueba con archivos reales y regla de licencia por archivo | 1 a 2 días | Independiente |

Orden sugerido: 1, R, 2, 3, 4. La etapa 9 puede ir en paralelo.

## 11. Riesgos

| Riesgo | Efecto | Qué se hace |
|---|---|---|
| La subida a Electron 44 no se aprueba o trae regresiones en el resto de la app | Vuelven los cuadros vacíos: cerca de un tercio de lo importable y casi toda transición sobre contenido real | Probar la app entera en Electron 44 antes del release; hasta entonces, dejar entrar al catálogo solo lo medido en Electron 43 |
| La falla parcial pasa sin que nadie la vea | Un bloque "verificado" sale sin contenido | Comparar contra un cuadro de referencia, no solo contra vacío |
| Diferencias contra Remotion (resorte, azar, fuentes) | Un bloque se ve distinto del original | Comparar 5 en la etapa 1; las fuentes reemplazadas cambian anchos y cortes de línea |
| Costo de React por cuadro | Preview lenta con varias islas | Medido (sección 15.4): 0,3 a 3 ms por isla y cuadro. El problema es que se redibujan las islas de todas las escenas; etapa 1b |
| Peso: React en cada proyecto | Instalación por proyecto y bundle más grande | Resuelto: los proyectos usan el React que Syka ya trae (sección 15.2) |
| Los componentes vienen pensados para 1280 x 720 | En vertical no se adaptan solos | Etapa 7; mientras tanto, catalogar por formato probado |
| Licencia | El código de remocn es MIT y viaja con su aviso. El shim reimplementa una API pública con código propio | Mantener la regla del importador y no leer el código de Remotion al ampliar el shim |
| Textos y marcas de ejemplo de remocn (su logo, datos inventados en inglés) | Un bloque sale con datos ajenos si nadie los cambia | Que el catálogo marque las props obligatorias y `gate` avise si quedó un valor por defecto |
| remocn cambia rápido (push diario) | Los bloques importados quedan viejos | `importados.json` guarda el commit; `--check` muestra qué cambió |

## 12. Decisiones para Sikora

1. **¿Avanzo con las etapas 1 y 2?**
2. **Prioridad del bug del rasterizador.** Recomiendo resolverlo antes de importar la tanda grande.
3. **Tipografías.** Sumar a Syka unas 10 familias libres (Manrope, Geist, Geist Mono, Instrument Sans, Bricolage
   Grotesque, Hanken Grotesk, Onest, Space Grotesk, JetBrains Mono, Sora) o seguir con reemplazos. Recomiendo
   sumarlas: los bloques se diseñaron con esos anchos y Syka no tiene ninguna monoespaciada.
4. **React.** Que venga con Syka (el compilador de proyectos lo entrega como hoy entrega Solid) o `npm i` por
   proyecto como GSAP. Recomiendo que venga con Syka: sin instalación y una sola copia.
5. **Fondos gsh.** Importar ya esos 115 componentes con un fondo liso del color base, o esperar a poder dibujar el
   degradado real. Recomiendo fondo liso ahora: la lista de prohibidos de Syka ya desaconseja los degradados de
   malla, y así entran casi todas las Product Scenes.
6. **Textos de ejemplo.** Traducirlos al importar o dejarlos en inglés y exigir props propias.
7. **Lottie.** Sumar el bloque a la librería con la versión liviana (sin expresiones). Recomiendo que sí, con la
   regla de que cada archivo Lottie entra con su licencia anotada.

## 13. Archivos

Nuevos en el repo (sin commitear):

- `docs/plans/remocn-integracion.md`
- `scripts/import-remocn.mjs`
- `docs/skills/syka-html-motion/blocks/remocn/`: `isla-react.tsx`, `isla/` (4 archivos), 3 bloques (2 archivos cada
  uno), `importados.json`, `LICENSE-remocn.txt`

Fuera del repo:

- `E:\Syka Studio\Pruebas\remocn-isla\`: proyecto de la prueba, `lab.tsx`, `dbg.tsx`, `lote.tsx` y `qa/`
- `E:\Syka Studio\Desarrollo\references\remocn`, `remocn-studio` y `snapcn`: los tres checkouts

No se tocó: `SKILL.md` de `syka-html-motion`, `blocks/catalog.json` ni el compilador de proyectos. Los bloques de
remocn y de snapcn todavía no están anunciados al agente; eso va en la etapa 3.

## 14. Segunda fuente: snapcn, y lottie-web

Agregado el 14/11/2026 a partir del catálogo de fuentes de Sikora (`fuentes-catalogo.md` en las notas compartidas).

### 14.1 snapcn

`github.com/shadcn-labs/snapcn` (MIT, commit `18b973d`), clonado en `references/snapcn`. Componentes de Remotion
para demos de producto: pasos de un agente, respuestas de IA, cursores y clics, logos, títulos, captions, marcos de
dispositivo, redes. Mismo formato de registro que remocn.

Lo que hay en el repo: 62 componentes en `snap-cn` y 3 ítems en `snap-cn-ui` (61 con página de documentación). El
registro nombra un tercer conjunto, `snap-cn-pro`, que no está en el repo: queda afuera.

Lo que usa de Remotion (script `qa/survey-snapcn.mjs`): `useCurrentFrame` 64, `useVideoConfig` 61,
`AbsoluteFill` 46, `getRemotionEnvironment` 42, `interpolate` 38, `Easing` 36, `delayRender` 28, `staticFile`
19, `Img` 15, `OffthreadVideo` 7, `spring` 4. Todo está en el shim salvo `OffthreadVideo` y `useCurrentScale`.
Sus `className` son de paso (no depende de Tailwind).

**El importador ya la lee.** `scripts/import-remocn.mjs` detecta la fuente por la carpeta del registro; cada bloque
sale con su origen, su titular y su licencia (`<nombre>.snapcn.js`, `LICENSE-snapcn.txt`). El resultado de remocn no
cambió (119 de 124 en Numbers, igual que antes).

| | Cantidad | Motivo |
|---|---|---|
| Pasan el filtro | 46 de 61 | |
| Video adentro del componente | 7 | Marcos de dispositivo y muros de reels con `OffthreadVideo` |
| `class-variance-authority` y `cn` | 5 | Fácil: permitir el paquete y dar un `cn` propio |
| Canvas o WebGL, `useCurrentScale`, `getInfo` de fuentes | 3 | Uno por motivo |

Probados en Syka, 8 componentes a tamaño nativo, un cuadro cada 0,2 s (170 cuadros):

- Dibujan todos los cuadros: agent-steps, answer-highlight, announce-title, button-press, drop-line, logo-assemble.
  agent-steps además mirado en 6 tiempos: el pedido, los pasos que se escriben y se tildan, y la respuesta final.
- count-grid: vacío solo en t = 0. karaoke-captions: vacío al principio y al final (0 a 0,2 y 4,6 a 5 s). En los dos
  casos puede ser el estado del componente y no el rasterizador; no lo confirmé.

Diferencias con remocn que importan:

- Sus páginas no traen `useWhen`, `avoidWhen`, `vibe` ni `length`: para el agente hay que escribir esa metadata
  (o derivarla de la descripción, que es larga y buena).
- En cambio trae `registry/__measured__.json`: tamaño, fps, duración, cuadro en que se asienta y cuántos caracteres
  entran en cada texto. El importador ya toma de ahí la duración; el resto sirve para avisar cuando un texto no entra.
- Los marcos de dispositivo son lo más valioso para demos de producto y lo único que pide trabajo nuevo: adentro del
  HTML no va `<video>`. Camino propuesto: el componente dibuja el marco y deja un hueco con medidas conocidas, y el
  video va como elemento nativo de Syka debajo, recortado a ese hueco.

Nombre de la carpeta: hoy todo vive en `blocks/remocn/`. Con dos fuentes conviene llamarla `blocks/react/` y dejar
el nombre de la fuente en cada archivo. Es un renombre sin riesgo mientras no esté anunciada al agente.

### 14.2 lottie-web

`airbnb/lottie-web` 5.13.0, MIT. Probado en el proyecto de prueba (`bloques/lottie.tsx`, escena `lottie`):

- Se carga con `autoplay: false` y en cada cambio del playhead se lleva al cuadro con `goToAndStop(cuadro, true)`,
  que dibuja en el momento. Acepta cuadros con decimales, así que acompaña cualquier fps de la escena.
- Resultado: 6 tiempos mirados y `gate` sin avisos (25 cuadros). El archivo era mínimo, escrito a mano: dos capas de
  formas con posición, rotación y escala animadas.
- **No probado:** archivos reales con máscaras, mates, degradados, imágenes, texto y precomposiciones.

Entra en el plan como un bloque más de la librería (etapa 12), con tres reglas:

1. **Versión liviana** (`lottie-web/build/player/lottie_light`, 168 KB): dibuja en SVG y no evalúa expresiones. La
   versión completa ejecuta con `eval` el JavaScript que traiga el archivo; un Lottie bajado de internet no puede
   correr código dentro de Syka.
2. **Solo render SVG.** El de canvas no va dentro de `<html>`.
3. **Cada archivo Lottie tiene su propia licencia.** La de lottie-web cubre el reproductor, no las animaciones. Un
   archivo entra a la biblioteca con su origen y su licencia anotados, igual que un audio.

Para qué sirve frente a lo que ya hay: íconos y personajes animados, ilustraciones y logos hechos en After Effects.
Para interfaz, cifras y títulos, los bloques de HTML y los de remocn y snapcn se editan por props; un Lottie no.

El bloque y el archivo de muestra quedaron en el proyecto de prueba; todavía no están en la librería.

## 15. Etapa 1: resultado (15/11/2026)

Hecha con Syka Dev en Electron 44 (`E:\Syka Studio\Datos-Pruebas`) y el proyecto `E:\Syka Studio\Pruebas\remocn-isla`.
Cuadros en `E:\Syka Studio\Pruebas\qa-salida\etapa1`, `etapa1b` y `cap-reproducir\etapa1*`. Nada commiteado.

### 15.1 Tipografías

- Las 10 familias aprobadas (Manrope, Geist, Geist Mono, Instrument Sans, Bricolage Grotesque, Hanken Grotesk, Onest,
  Space Grotesk, JetBrains Mono, Sora) salen de `github.com/google/fonts` (`ofl/<familia>`). Las 10 son SIL OFL 1.1
  según su `METADATA.pb` y su `OFL.txt`; ninguna declara nombre de fuente reservado.
- Van por el mismo camino que las incluidas: `packages/runtime/src/fonts/assets/` (archivo variable, solo el eje
  vertical, y su `<Familia>-OFL.txt` al lado) y `WebFonts` en `fixtures.ts`. Suman unos 1,9 MB. Créditos en
  `CREDITS.md` y `LICENSE_POLICY.md`.
- `isla/fuentes.ts` exporta `INCLUIDAS` (ahora 21 familias, igual a `WebFonts`) y el importador la lee de ahí: los
  bloques usan la familia original. La monoespaciada por defecto pasa a Geist Mono (antes Consolas, del sistema).
- Verificado: escena `tipografias` en 3 tiempos, las 10 en regular y negrita con acentos y ñ, cada una con su forma.
- No tocado: `scripts/import-motion-blocks.mjs` sigue mapeando Geist a Inter y JetBrains Mono a Source Code Pro
  (`FONT_MAP`); se puede quitar ese reemplazo.

### 15.2 React incluido en Syka

- Syka ya trae React 19.2.8 en su app web (lo usa el chat del agente). El compilador de proyectos marca `react`,
  `react/jsx-runtime`, `react-dom` y `react-dom/client` como externos (`apps/desktop/src/projects.ts`, `EXTERNAL`)
  y `packages/reconciler/src/evaluate.ts` los entrega desde esa copia, igual que a solid-js. Una sola copia para
  todas las islas.
- No hace falta tocar el empaquetado ni el instalador: React ya viaja dentro del bundle de la app web.
- Verificado: `remocn-isla` compila y dibuja sin `node_modules/react` ni `react-dom` (movidos a
  `Pruebas\remocn-isla-respaldo`). `tsc` del reconciler y del escritorio pasan.
- Pendiente: el `package.json` del reconciler no declara react como peer (no lo toqué para no mover el lock), y el
  proyecto no tiene tipos de React para el editor de código; los bloques igual compilan.

### 15.3 Endurecer

| Punto | Qué se hizo | Verificación |
|---|---|---|
| Reproduciendo | `reproducir.mjs` sobre una escena con 4 islas (2 UI, números, transición) | 0 cuadros vacíos, 0 errores de dibujo. Su comparación cuadro a cuadro supone una sola caja que cubre la escena, así que con 4 no aplica: se miró la hoja |
| Costo con varias islas | La isla anota en `globalThis.__sykaIslas` cuadros y ms; `qa/costo.mjs` lo lee por CDP | Ver 15.4 |
| Cuadros con decimales | Revisado | Las composiciones de Syka van a 30 cuadros por segundo y el playhead llega en cuadros enteros también en la preview (con y sin `suave` se dibujó la misma cantidad). `suave` hoy no cambia nada; el redondeo a cuadro entero es lo correcto |
| Paths | `isla/trazos.ts` suma `getSubpaths`, `getBoundingBox` (con las panzas de las curvas), `reversePath` e `interpolatePath` (mezcla trazos de distinta escritura pasando todo a cúbicas), con lector de trazos propio | Pruebas en Node y escena `trazos` en 3 tiempos. En remocn solo queda uno trabado por `warpPath` |
| Controles de `config.ts` | El importador evalúa `config.ts` aislado y guarda `controls` (tipo, defecto, rango, opciones) en `importados.json`; el envoltorio sale con un tipo `<Bloque>Props` | Los 3 bloques de la librería regenerados |
| Imágenes | Syka solo resuelve rutas del proyecto en los `<img>` que crea Solid. La isla monta uno oculto por cada ruta de imagen que aparece en las props (o en `archivos`), espera su URL `blob:` y `staticFile` / `Img` la usan. `Img` retiene en la fase de layout | Escena `imagenes`: data URL, ruta en props y `staticFile` dibujan desde el cuadro 0; `file://` no (Syka no lo carga, está bien) |

### 15.4 Costo por cuadro

- Una isla tarda de 0,2 a 3 ms por cuadro (media); picos de 100 a 750 ms la primera vez que monta.
- El problema real: el editor le pasa el playhead a **todas** las escenas del proyecto, así que al reproducir una se
  redibujan las islas de todas (unas 80 en el proyecto de prueba, 60 a 80 ms por cuadro). Las cajas de las escenas que
  no se ven no se distinguen en el DOM (todas cuelgan del mismo canvas, visibles).
- Arreglo parcial en la isla: no redibuja fuera de `[start, end]` y se queda quieta en el último cuadro de la
  animación (`tope`, por defecto `frames - 1`). Con eso el editor pasó de dibujar 88 a 155 de 240 cuadros al
  reproducir la escena de 4 islas.
- Arreglo de fondo (etapa 1b): que el motor avise qué escena se ve o que no empuje el playhead a las demás.

### 15.5 Importador después de la etapa

- remocn completo: 557 de 825 importables. Los dos frenos grandes siguen siendo timers (201) y canvas/WebGL (161).
- snapcn: 46 de 61, igual que antes.

### 15.6 Archivos de la etapa

- Repo: `packages/runtime/src/fonts/fixtures.ts` y `assets/` (20 archivos nuevos), `CREDITS.md`, `LICENSE_POLICY.md`,
  `apps/desktop/src/projects.ts`, `packages/reconciler/src/evaluate.ts`, `docs/skills/syka-html-motion/blocks/remocn/`
  (`isla-react.tsx`, `isla/cuadros.ts`, `isla/trazos.ts`, `isla/fuentes.ts`, los 3 bloques e `importados.json`),
  `scripts/import-remocn.mjs`.
- Proyecto de prueba: `bloques/etapa1.ts`, `bloques/prueba-png.ts`, `assets/prueba.png`, escenas `tipografias`,
  `imagenes`, `trazos`, `multi`, `suave`; `qa/costo.mjs`, `qa/abrir.mjs`, `qa/sondear.mjs`.
