# Bloques de la isla: Logos y marca

31 bloques probados en Syka: material para partir, no escenas para repetir. **Antes de escribir tu escena:** (1) elegí dos o tres de la tabla por "Qué hace"; (2) leé su código con `syka_skills` (`name: "syka-html-motion"`, `file: "blocks/remocn/<id>.remocn.js"`, sin el `remocn/` del id): la función del componente tiene el layout, los tiempos en cuadros (30 por segundo), las curvas y los detalles que a mano no salen; (3) armá tu pieza con `useGsap` tomando de cada uno lo que sirva (cómo portar: syka-html-motion, sección blocks) y anotá en SPEC (PIEZAS) "de <id>: <qué tomaste>". Leer esta tabla sin abrir el código no alcanza: lo que sirve está en el código.

Si uno ya es la escena tal cual, montalo entero: copiá sus `needs` (catalog.json, mismo id) a `bloques/` del proyecto y pasale id, start, end y props. "Toma del proyecto" nombra los textos y datos que recibe por props (lo demás muestra el ejemplo, en inglés). "Mínimo" es lo que dura a velocidad normal; más corto, con `velocidad` en la caja (12 s en 10 s: `velocidad={1.2}`).

| id | Qué es | Qué hace | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/bass-drop` | Logo con golpe de graves | A trailer build breathes in with a tracked line, goes silent, then drops into the big gradient logo. | build | 16:9 9:16 | 5 s |
| `remocn/blink-cut` | Corte en parpadeo | Words blink in a fixed rhythm across changing layouts and grounds, then cut to the logo and a tagline. | brand, line, framesPerWord | 16:9 | 5 s |
| `remocn/bounce-logo` | Logo que rebota | The wordmark bounces around the frame like an old DVD logo until it hits the corner and resolves. | brand, line | 16:9 9:16 | 5.6 s |
| `remocn/bracket-index` | Índice entre corchetes | Indexed bracket labels step through words, then the brackets close around the product name. | prefix, product | 16:9 9:16 | 6 s |
| `remocn/collab-lockup` | Logo de colaboración (A × B) | Two logos glide together and join with a multiplication sign under a glowing arc, with a caption. | caption, joiner | 16:9 9:16 | 4 s |
| `remocn/cta-collapse-mark` | Llamado a la acción que colapsa en el logo | A call to action collapses into pixels that rebuild the Remocn wordmark, with a URL beneath. | cta, url | 16:9 9:16 | 4.6 s |
| `remocn/dynamic-letter` | Letra dinámica | One letter of the wordmark cuts through shape treatments on the beat, then lands on a final style. | text, final, beat | 16:9 9:16 | 3.67 s |
| `remocn/first-light` | Primera luz | A band of light climbs along a baseline and lights the wordmark as it passes, with a tagline below. | name, tagline | 16:9 9:16 | 4 s |
| `remocn/flip-sting` | Cortina de logo que gira | The camera pulls out of a flip-book of frames inside the logo letters until the logo fills with gradient. | line | 16:9 9:16 | 4.33 s |
| `remocn/giant-mark-backdrop` | Logo gigante de fondo | A small wordmark balloons into a giant backdrop while a prompt card pops in and types. | prompt, placeholder | 16:9 9:16 | 4.2 s |
| `remocn/glyph-block-decode` | Decodificación en bloques | Blocky glyphs flicker and decode into a product name, then its URL decodes and is underlined. | name, url | 16:9 9:16 | 4.6 s |
| `remocn/glyph-matrix` | Matriz de glifos | A round LED dot matrix counts 3-2-1, then its dots hop into a pixel R and the name types in. | label | 16:9 9:16 | 6 s |
| `remocn/gravity-grid` | Grilla con gravedad | A grid bends into a gravity well as a mass falls, and the logo lands at its bottom. | name, caption | 16:9 9:16 | 6.67 s |
| `remocn/heat-trace` | Trazo de calor | A heat line traces the wordmark in warm-to-cool gradient colours, with a tagline beneath. | name, tagline, eyebrow | 16:9 9:16 | 4 s |
| `remocn/ink-bloom` | Florecer de tinta | A drop of ink falls, blooms across the page and settles into the logo. | name | 16:9 | 6.67 s |
| `remocn/introducing` | Presentamos… | An eyebrow settles then lifts as the wordmark lands with a sweep of light and a tagline. | eyebrow, name, tagline | 16:9 9:16 | 4 s |
| `remocn/light-signature` | Firma de luz | A red light streak chases across the wordmark under an eyebrow, with a tagline below. | eyebrow, name, tagline | 16:9 9:16 | 4 s |
| `remocn/logo-construct` | Logo que se construye | A blueprint grid draws the logo's construction lines, then the logo inks in and the wordmark settles. | name | 16:9 9:16 | 8 s |
| `remocn/noise-forge-sting` | Logo forjado desde ruido | A seam of light forges the wordmark out of hot noise, then it cools beneath a tagline. | tagline | 16:9 | 4.2 s |
| `remocn/paper-plane` | Avión de papel | A paper plane flies a dotted path past three stops and lands as the full stop of the wordmark. | url | 16:9 | 7.33 s |
| `remocn/play-of-the-game` | Jugada del partido | A banner slices in, the logo slams in as the player, then a stat plate flashes with a gradient highlight. | title, role, stat, highlight | 16:9 9:16 | 3.33 s |
| `remocn/quadtree-mark` | Logo por subdivisión (quadtree) | The R mark is built from subdividing pixel squares that refine into a sharp logo, then the name appears. | name | 16:9 9:16 | 4.33 s |
| `remocn/ripple-mark` | Logo con onda | Dots ripple outward across the frame and light up the R mark, then the name appears beside it. | name | 16:9 | 4.67 s |
| `remocn/sequel-numeral` | Número de secuela | The wordmark opens beside a giant numeral that drops in and grows, with a part-two tagline. | name, numeral, tagline | 16:9 9:16 | 4.67 s |
| `remocn/shape-morph-o` | Forma que se vuelve O | A shape morphs through several forms, then lands as the O of the wordmark beside the R mark. | word, mark | 16:9 9:16 | 5.33 s |
| `remocn/signal-resolve` | Señal que se resuelve | Noisy scope traces are swept clean into a single line that locks into the logo with a caption. | name, caption, traces | 16:9 | 8.33 s |
| `remocn/snap-click` | Encastre con clic | The two halves of the logo slam together at a seam with a click, then a label types beneath. | text, label | 16:9 9:16 | 3.5 s |
| `remocn/spell-out` | Deletreo | Letters drop in one at a time with hyphens between them, then close into the word with a line beneath. | name, line | 16:9 9:16 | 5 s |
| `remocn/title-converge` | Título que converge | Letters drift in from off-frame on their own paths and converge into the logo between two rules. | word | 16:9 9:16 | 5.83 s |
| `remocn/transit-lines` | Líneas de transporte | Metro-map lines converge on a hub station that resolves into the logo as the next stop. | title, kicker | 16:9 9:16 | 4.5 s |
| `remocn/word-burst-cards` | Tarjetas de palabras que estallan | A headline bursts word by word into floating cards and photos, then the logo and caption land. | line, caption, reverse, showLogo | 16:9 9:16 | 4.2 s |
