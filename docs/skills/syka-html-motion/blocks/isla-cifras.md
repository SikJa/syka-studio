# Bloques de la isla: Cifras y contadores

47 bloques probados en Syka: material para partir, no escenas para repetir. **Antes de escribir tu escena:** (1) elegí dos o tres de la tabla por "Qué hace"; (2) leé su código con `syka_skills` (`name: "syka-html-motion"`, `file: "blocks/remocn/<id>.remocn.js"`, sin el `remocn/` del id): la función del componente tiene el layout, los tiempos en cuadros (30 por segundo), las curvas y los detalles que a mano no salen; (3) armá tu pieza con `useGsap` tomando de cada uno lo que sirva (cómo portar: syka-html-motion, sección blocks) y anotá en SPEC (PIEZAS) "de <id>: <qué tomaste>". Leer esta tabla sin abrir el código no alcanza: lo que sirve está en el código.

Si uno ya es la escena tal cual, montalo entero: copiá sus `needs` (catalog.json, mismo id) a `bloques/` del proyecto y pasale id, start, end y props. "Toma del proyecto" nombra los textos y datos que recibe por props (lo demás muestra el ejemplo, en inglés). "Mínimo" es lo que dura a velocidad normal; más corto, con `velocidad` en la caja (12 s en 10 s: `velocidad={1.2}`).

| id | Qué es | Qué hace | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/abacus-count` | Conteo en ábaco | Abacus beads slide along their rods to count up to 48,216 | label, value | 16:9 9:16 | 5.5 s |
| `remocn/beat-count` | Conteo al ritmo | A big thin numeral counts to 64 in steps locked to a BPM, with a small caption | prefix, suffix, label, value, from, beats, bpm, decimals | 16:9 9:16 | 5.33 s |
| `remocn/calendar-pick` | Fecha marcada en calendario | A month calendar picks a launch day, tagging dates with small event labels | title, month, year, timeRange, eventLabel, firstWeekday, daysInMonth, today | 16:9 9:16 | 5.6 s |
| `remocn/carry-count` | Suma con acarreo | A big counter reaches 13,580 with a small caption, \"scenes students built in week one\" | label, value, from, steps | 16:9 9:16 | 5 s |
| `remocn/chevron-run` | Fila de chevrones | A wall of chevrons locks into one giant gradient chevron, then a figure and serif caption drop in. | value, caption | 16:9 9:16 | 4.67 s |
| `remocn/churn-count` | Conteo de bajas | A huge frame counter reaches 72,960 under a small blue caption on black | label, value, from | 16:9 | 4.33 s |
| `remocn/combo-counter` | Contador de combo | A gradient hit counter climbs to '12 HIT COMBO' with rating words like 'PERFECT' | — | 16:9 9:16 | 4.4 s |
| `remocn/compact-stat` | Cifra compacta | A long number retracts into a compact figure with a gradient K, M or B suffix, then grows. | prefix, label, value, decimals | 16:9 9:16 | 4.33 s |
| `remocn/concentric-scale` | Escala concéntrica | Concentric dotted discs scale up step by step until the last glowing disc lands a large figure and label. | — | 16:9 9:16 | 5.83 s |
| `remocn/core-sum` | Suma central | A monospace figure sums up to 2,097,152 beside a divider and a small caption | prefix, suffix, label, partLabel, value, parts | 16:9 9:16 | 5 s |
| `remocn/diminuendo` | Cifras que bajan | Huge counter climbs to 860,000 while each trailing digit group fades quieter than the last | prefix, suffix, label, separator, value, from, ratio | 16:9 9:16 | 4 s |
| `remocn/domino-run` | Fila de dominós | Dominoes tip over in a chain, each bigger than the last, until the largest sets off a big stat. | value, caption, count | 16:9 9:16 | 5.5 s |
| `remocn/dot-sort` | Puntos que se ordenan | Dots sort into rows by group, the logo row largest at 41% | highlight | 16:9 9:16 | 5 s |
| `remocn/figure-reels` | Rodillos de cifras | A figure rolls up like an odometer between two scrolling image reels, then a label and mark fade in. | prefix, suffix, label, from, to | 16:9 9:16 | 5 s |
| `remocn/figure-to-label` | De la cifra a la etiqueta | A halftone-dot figure resolves on a ruled card, then collapses so a label word types out beside it. | value, word, eyebrow | 16:9 9:16 | 4.6 s |
| `remocn/flash-count` | Conteo con destello | A counter lands on 3,600 with a camera-flash pop, an exposure eyebrow in the corner | prefix, suffix, label, eyebrow, value, from, decimals, flashAt | 16:9 9:16 | 4 s |
| `remocn/high-score` | Récord | A pixel arcade table inserts a new top entry, 'NEW HIGH SCORE', above four lower scores | player, title, flash, playerScore | 16:9 9:16 | 5.5 s |
| `remocn/lean-count` | Conteo inclinado | A heavy figure counts up in a few surges, each snapping its slant, beside a short label. | prefix, suffix, label, value, from, decimals, lean, steps | 16:9 9:16 | 4.33 s |
| `remocn/live-ticker` | Cotización en vivo | A big comma-separated counter rolls its digits up like a live ticker with a feed above | unit, name, kicker, value | 16:9 9:16 | 5 s |
| `remocn/lumen-count` | Conteo luminoso | A glowing number counts up with a soft floor reflection and a caption beneath it. | suffix, label, eyebrow, value, from | 16:9 9:16 | 4 s |
| `remocn/magnitude-push` | Empuje de magnitud | A figure grows digit by digit, each push zooming the camera out, then a caption lands beneath. | value, suffix, label | 16:9 9:16 | 4.33 s |
| `remocn/mvp-card` | Tarjeta de jugador destacado | A player card slams open beside a giant gradient MVP word while three stats count up on the card. | title, kicker, event, role, number | 16:9 9:16 | 3.5 s |
| `remocn/number-mosaic` | Mosaico de números | A field of ticking digits dims while the cells forming the number light up, then a lockup appears beneath. | value, label, name | 16:9 9:16 | 4.67 s |
| `remocn/packed-count` | Conteo apretado | A counter climbs with digits packing tight, then a blue fill sweeps across it under a caption. | prefix, suffix, label, value, from | 16:9 9:16 | 4.33 s |
| `remocn/pitch-over` | Curva que se inclina | A big number counts up above a ruler of ticks while a marker slides along it. | prefix, suffix, label, value, from, decimals | 16:9 9:16 | 4 s |
| `remocn/plus-open` | Más que se abre | A figure with a plus sign rises in, then the plus opens like a door onto the next statement. | value, label, next | 16:9 9:16 | 5 s |
| `remocn/point-hop` | Punto que salta | A decimal point hops between digits to change units, ending on a value with a metric prefix. | unit, label, value | 16:9 | 5 s |
| `remocn/press-stat` | Cifra impresa | A monospace caption presses out and a large figure counts up beside it to a percentage. | before, prefix, suffix, value, from | 16:9 9:16 | 4 s |
| `remocn/price-slate` | Pizarra de precios | An old price is struck through and set aside while the new price spins in on digit reels. | price, was, lead, note, availability, product, name | 16:9 9:16 | 4.67 s |
| `remocn/rank-climb` | Subida de puesto | A ranked list reorders as the brand climbs from a low position to number one, with vote counts. | brand, eyebrow, caption, from, to | 16:9 9:16 | 5.83 s |
| `remocn/res-climb` | Subida de resolución | A number resolves from coarse blocks through sharper resolutions into a crisp glowing figure with a caption. | value, label, eyebrow | 16:9 9:16 | 3.83 s |
| `remocn/ruler-scrub` | Regla que se recorre | A ruler scrubs past ticks until the year 2026 lands in a gradient numeral | format, label, from, to, step | 16:9 9:16 | 5 s |
| `remocn/shot-clock` | Reloj de posesión | A shot clock counts down to 0.0 in red, then 'SHIPPED' lands 'at the buzzer' | title, subtitle, label, period, alarm, from, tenthsBelow | 16:9 9:16 | 5.5 s |
| `remocn/smash-count` | Conteo con golpe | A giant numeral hard-cuts up through larger values between corners and lands beside a small caption. | prefix, suffix, label, value, from, cuts | 16:9 9:16 | 4 s |
| `remocn/stat-sequence` | Secuencia de cifras | Three large stats cut in one after another, then shrink together into a summary row. | name, eyebrow, beat | 16:9 9:16 | 5.67 s |
| `remocn/studio-reflection` | Cifra con reflejo de estudio | A chrome gradient figure catches sweeping light bands over a floor reflection, with an eyebrow and label. | value, label, eyebrow | 16:9 9:16 | 4 s |
| `remocn/t-minus` | Cuenta T menos | A mission clock ticks T-minus with rolling characters, then slams 'LIFTOFF' over a sunrise glow | title, subtitle, stage, status, from, beat | 16:9 9:16 | 5 s |
| `remocn/tall-count` | Conteo alto | A tall condensed figure counts up beside a short caption while its width opens and it lifts into place. | prefix, suffix, label, value, from, decimals | 16:9 9:16 | 4 s |
| `remocn/tally-marks` | Palitos de conteo | Hand-drawn tally marks fill rows, straighten into neat groups and resolve into a counted total. | label, value, rows, groupsPerRow | 16:9 9:16 | 6 s |
| `remocn/thin-slab` | Losa fina | A big '1 day' contrasted with a thin progress slab labeled 14x faster than by hand | title | 16:9 9:16 | 4.5 s |
| `remocn/thread-weave` | Tejido de hilos | A figure or mark is woven row by row on a loom of cream cells, then a caption settles. | value, caption, motif | 16:9 9:16 | 5.83 s |
| `remocn/ticker-tape` | Cinta de cotizaciones | Bands of stock quotes scroll, brake to a stop on a hero symbol, which scales into a price poster. | symbol, price, name, change | 16:9 9:16 | 5 s |
| `remocn/timer-duel` | Duelo de cronómetros | Two stopwatch timers run side by side, the faster one ending on 38x faster | beforeLabel, afterLabel, before, after | 16:9 9:16 | 5.67 s |
| `remocn/times-turn` | Giro de tiempos | A quiet unit beside a large figure is replaced by a turning multiplication sign, then the figure swells. | value, before, label | 16:9 | 4.33 s |
| `remocn/timing-tower` | Torre de tiempos | A racing timing tower reorders lap by lap until the hero reaches P1, then settles into a poster with the gap. | code, interval, intervalLabel, lap, laps | 16:9 | 5.5 s |
| `remocn/weight-cut` | Bajada de peso | A heavy figure counts down to a small value as its strokes thin to a light weight. | prefix, suffix, eyebrow, label, value, from, decimals, lightWeight | 16:9 | 4 s |
| `remocn/zero-stretch` | Cero que se estira | The zero in a number stretches into a glossy pill that holds a label word, then a caption lands. | value, label, caption | 16:9 9:16 | 4.5 s |
