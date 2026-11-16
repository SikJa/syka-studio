# Bloques de la isla: Logos y marca

31 bloques probados en Syka. Elegí por "Usar cuando"; la ficha completa (props, evitarCuando, needs) está en catalog.json con el mismo id. Copiá los `needs` a `bloques/` del proyecto y montalo con id, start, end y props (syka-html-motion, sección blocks).

La columna "Toma del proyecto" nombra los textos y datos que le pasás por props; lo que no le pases muestra el ejemplo, en inglés. "Mínimo" es lo que dura a velocidad normal: si la escena es más corta, pasale `velocidad` a la caja (12 s en 10 s: `velocidad={1.2}`); si es más larga, queda quieto en su último cuadro.

| id | Qué es | Usar cuando | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/bass-drop` | Logo con golpe de graves | A trailer-style opener that builds tension before revealing the product name. | build | 16:9 9:16 | 5 s |
| `remocn/blink-cut` | Corte en parpadeo | A fast, loud word montage that ends on the product name. | brand, line, framesPerWord | 16:9 | 5 s |
| `remocn/bounce-logo` | Logo que rebota | A playful, meme-aware sting for a casual product or community video. | brand, line | 16:9 9:16 | 5.6 s |
| `remocn/bracket-index` | Índice entre corchetes | A for-X, for-Y, for-Z beat that lists use cases before naming the product. | prefix, product | 16:9 9:16 | 6 s |
| `remocn/collab-lockup` | Logo de colaboración (A × B) | A partnership or integration announcement with two brands. | caption, joiner | 16:9 9:16 | 4 s |
| `remocn/cta-collapse-mark` | Llamado a la acción que colapsa en el logo | The final beat of a launch film: a call to action and URL that resolve into the logo. | cta, url | 16:9 9:16 | 4.6 s |
| `remocn/dynamic-letter` | Letra dinámica | A logo sting for a design or type product that should show the identity is flexible. | text, final, beat | 16:9 9:16 | 3.67 s |
| `remocn/first-light` | Primera luz | A calm, premium logo reveal at the very start or end of a launch film. | name, tagline | 16:9 9:16 | 4 s |
| `remocn/flip-sting` | Cortina de logo que gira | A kinetic logo sting where the letters act as a stencil for rapid flat frames. | line | 16:9 9:16 | 4.33 s |
| `remocn/giant-mark-backdrop` | Logo gigante de fondo | A prompt-to-video or AI-assistant beat where the typed request lands on a giant brand backdrop. | prompt, placeholder | 16:9 9:16 | 4.2 s |
| `remocn/glyph-block-decode` | Decodificación en bloques | A name reveal for a studio or product with a URL the viewer should remember. | name, url | 16:9 9:16 | 4.6 s |
| `remocn/glyph-matrix` | Matriz de glifos | A countdown to launch that ends in the logo. | label | 16:9 9:16 | 6 s |
| `remocn/gravity-grid` | Grilla con gravedad | A physics-flavoured reveal for a platform with weight and gravity as the metaphor. | name, caption | 16:9 9:16 | 6.67 s |
| `remocn/heat-trace` | Trazo de calor | A developer-tool or hardware launch where a thermal glow suits the brand. | name, tagline, eyebrow | 16:9 9:16 | 4 s |
| `remocn/ink-bloom` | Florecer de tinta | A craft, editorial or analogue-flavoured brand reveal. | name | 16:9 | 6.67 s |
| `remocn/introducing` | Presentamos… | A product announcement that opens with Introducing and a one-line tagline. | eyebrow, name, tagline | 16:9 9:16 | 4 s |
| `remocn/light-signature` | Firma de luz | A new-version reveal that carries a short eyebrow such as The all-new. | eyebrow, name, tagline | 16:9 9:16 | 4 s |
| `remocn/logo-construct` | Logo que se construye | A design-system or brand-identity launch that wants to show how the mark is built. | name | 16:9 9:16 | 8 s |
| `remocn/noise-forge-sting` | Logo forjado desde ruido | A launch opener that wants a heated, forged reveal of the brand. | tagline | 16:9 | 4.2 s |
| `remocn/paper-plane` | Avión de papel | A write, render, launch workflow beat that ends on the brand. | url | 16:9 | 7.33 s |
| `remocn/play-of-the-game` | Jugada del partido | A playful recap or hero-stat beat for a solo-builder launch, like shipped in 6 hours. | title, role, stat, highlight | 16:9 9:16 | 3.33 s |
| `remocn/quadtree-mark` | Logo por subdivisión (quadtree) | A logo reveal for an imaging, graphics or codec product, with pixels refining into the mark. | name | 16:9 9:16 | 4.33 s |
| `remocn/ripple-mark` | Logo con onda | A logo reveal that starts from a dot field, suited to a data or infrastructure brand. | name | 16:9 | 4.67 s |
| `remocn/sequel-numeral` | Número de secuela | A v2 or sequel announcement where the version number is the hero. | name, numeral, tagline | 16:9 9:16 | 4.67 s |
| `remocn/shape-morph-o` | Forma que se vuelve O | A playful logo reveal where one letter of the brand starts as a shape. | word, mark | 16:9 9:16 | 5.33 s |
| `remocn/signal-resolve` | Señal que se resuelve | A message about cutting through noise, such as monitoring, search or analytics. | name, caption, traces | 16:9 | 8.33 s |
| `remocn/snap-click` | Encastre con clic | A short, punchy logo sting with a tactile click. | text, label | 16:9 9:16 | 3.5 s |
| `remocn/spell-out` | Deletreo | A name people mispronounce, where spelling it out is the hook. | name, line | 16:9 9:16 | 5 s |
| `remocn/title-converge` | Título que converge | A slow, cinematic title card for a launch film that ends on the brand name. | word | 16:9 9:16 | 5.83 s |
| `remocn/transit-lines` | Líneas de transporte | A platform or integrations product where many things converge in one place. | title, kicker | 16:9 9:16 | 4.5 s |
| `remocn/word-burst-cards` | Tarjetas de palabras que estallan | An everything-you-built beat where many screens or photos explode outward from a line of text. | line, caption, reverse, showLogo | 16:9 9:16 | 4.2 s |
