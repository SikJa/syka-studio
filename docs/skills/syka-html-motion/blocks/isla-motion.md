# Bloques de la isla: Motion abstracto

20 bloques probados en Syka. Elegí por "Usar cuando"; la ficha completa (props, evitarCuando, needs) está en catalog.json con el mismo id. Copiá los `needs` a `bloques/` del proyecto y montalo con id, start, end y props (syka-html-motion, sección blocks).

La columna "Toma del proyecto" nombra los textos y datos que le pasás por props; lo que no le pases muestra el ejemplo, en inglés. "Mínimo" es lo que dura a velocidad normal: si la escena es más corta, pasale `velocidad` a la caja (12 s en 10 s: `velocidad={1.2}`); si es más larga, queda quieto en su último cuadro.

| id | Qué es | Usar cuando | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/bauhaus-build` | Friso Bauhaus que se arma | A launch or chapter opener should build an abstract geometric poster and end on an open band for the title. | — | 16:9 9:16 | 5 s |
| `remocn/chord-ring` | Anillo de integraciones unidas | An integrations beat showing that your product connects with many tools around a central hub. | caption, brandIndex | 16:9 9:16 | 5.5 s |
| `remocn/dot-field-morph` | Campo de puntos que forma íconos y logo | A feature tour where each capability is an icon formed from dots, ending on your logo. | count | 16:9 9:16 | 8.33 s |
| `remocn/flock-form` | Bandada que forma una flecha | A logo reveal where hundreds of small shapes assemble into your brand mark. | count | 16:9 9:16 | 6 s |
| `remocn/flow-field` | Partículas en un campo de flujo | A title card, quote or hero shot needs a quiet, organic line texture behind it that keeps moving without drawing attention. | particles, trailLength, strokeWidth, loopFrames | 16:9 9:16 | 10 s |
| `remocn/fourier-sum` | Suma de Fourier hasta la onda cuadrada | Explaining how many simple parts combine into one result (\"Many parts. One signal.\"). | title, periods | 16:9 9:16 | 5.83 s |
| `remocn/isometric-build` | Escultura isométrica que crece | An opener or section break should build something in about a second, a small city or stack that reads as infrastructure, platform or growth. | grid, maxHeight, stagger, gap, floors | 16:9 9:16 | 3 s |
| `remocn/life-grid` | Juego de la vida en grilla | A tech, AI or simulation story needs a background that visibly computes, with rule-based structures forming, colliding and dying. | cols, density, framesPerGeneration, gap, showGrid | 16:9 9:16 | 10 s |
| `remocn/mondrian-split` | Grilla Mondrian que se reparte | A launch, section break, or product intro needs a bold, flat geometric opener that ends on a clean color field for the title. | splits, lineWeight, expandCell | 16:9 9:16 | 4.83 s |
| `remocn/path-search` | Búsqueda del camino más corto | Explaining routing, search or an AI agent finding a path around obstacles. | startLabel, goalLabel, cols, rows | 16:9 9:16 | 5 s |
| `remocn/pattern-tile` | Mosaico de una sola pieza | Explaining how a pattern or design system is built from one rule repeated and transformed. | unit | 16:9 9:16 | 6 s |
| `remocn/pendulum-wave` | Ola de péndulos | A scene needs a calm, hypnotic background loop that is clearly rule-based, with order dissolving into waves and snapping back into a line. | count, cycles, loopFrames, showGuides | 16:9 9:16 | 15 s |
| `remocn/phyllotaxis` | Espiral de girasol (filotaxis) | An opener or section break should grow something natural and precise in about two seconds, then keep a gentle idle motion. | count, size, arm, growFrames, pulseFrames, rotation | 16:9 9:16 | 5.5 s |
| `remocn/ring-align` | Anillos que se alinean y revelan una palabra | A reveal of a single word (\"Aligned.\") that should feel like a lock clicking into place. | word, rings | 16:9 9:16 | 4.33 s |
| `remocn/speed-lines` | Líneas de velocidad con aplaste | An element should make a sharp entrance, such as a card, logo, or number that flies in fast, stretches with its speed, and lands with weight, overshoo | count, spread, duration, bounce, squash, x, y, delay | 16:9 9:16 | 1.83 s |
| `remocn/squiggle` | Línea ondulada que se dibuja | A word, a number, or a button needs a live underline or accent on the frame it lands, such as a click, a count finishing, or a beat. | shape, amplitude, wavelength, length, angle, x, y, settle | 16:9 | 2.67 s |
| `remocn/string-art` | Arte de hilos en un anillo | A math, algorithm or engineering story needs a precise generative figure that builds itself and then transforms. | pins, from, to, morphFrames, sweep, threadOpacity, showLabel | 16:9 9:16 | 11.33 s |
| `remocn/topo-lines` | Curvas de nivel que respiran | A title, quote or section card needs a quiet line texture behind it that moves slowly enough to read over. | levels, peaks, highlight, indexEvery, loopFrames | 16:9 9:16 | 10 s |
| `remocn/truchet-flip` | Mosaico Truchet que gira en ola | A scene needs a flat geometric pattern bed that moves by one rule, each tile turning a quarter as a wave passes and the lines reconnecting across the  | tiles, passes, waveMode, resolve, variant | 16:9 9:16 | 4 s |
| `remocn/venn-merge` | Diagrama de Venn que se funde en el logo | Explaining that your product sits at the overlap of two or three disciplines. | center, caption | 16:9 9:16 | 5 s |
