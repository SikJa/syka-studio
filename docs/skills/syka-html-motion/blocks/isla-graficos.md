# Bloques de la isla: Gráficos y mapas

74 bloques probados en Syka: material para partir, no escenas para repetir. **Antes de escribir tu escena:** (1) elegí dos o tres de la tabla por "Qué hace"; (2) leé su código con `syka_skills` (`name: "syka-html-motion"`, `file: "blocks/remocn/<id>.remocn.js"`, sin el `remocn/` del id): la función del componente tiene el layout, los tiempos en cuadros (30 por segundo), las curvas y los detalles que a mano no salen; (3) armá tu pieza con `useGsap` tomando de cada uno lo que sirva (cómo portar: syka-html-motion, sección blocks) y anotá en SPEC (PIEZAS) "de <id>: <qué tomaste>". Leer esta tabla sin abrir el código no alcanza: lo que sirve está en el código.

Si uno ya es la escena tal cual, montalo entero: copiá sus `needs` (catalog.json, mismo id) a `bloques/` del proyecto y pasale id, start, end y props. "Toma del proyecto" nombra los textos y datos que recibe por props (lo demás muestra el ejemplo, en inglés). "Mínimo" es lo que dura a velocidad normal; más corto, con `velocidad` en la caja (12 s en 10 s: `velocidad={1.2}`).

| id | Qué es | Qué hace | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/activity-rings` | Anillos de actividad | Concentric activity rings lap their goal while three metrics count up beside them | title | 16:9 9:16 | 4.33 s |
| `remocn/area-compare` | Comparación de áreas | Two discs compare bundle sizes while 14x smaller settles in big type | label, before, after, unit, verdict, shape, beforeValue, afterValue | 16:9 9:16 | 5 s |
| `remocn/balance-beam` | Balanza de comparación | A seesaw tips as one Remocn block outweighs a pile of hours, tools and revisions | accentLabel, title, subtitle | 16:9 9:16 | 5.83 s |
| `remocn/beeswarm` | Gráfico de enjambre | Two dot swarms, before and after, settle on an axis showing 3.4 versus 10.6 | axisLabel, totalLabel, count, tickStep | 16:9 9:16 | 5 s |
| `remocn/benchmark-race` | Carrera de benchmarks | Lanes race on a shared clock and Remocn finishes first, shown as 12x faster | unit, statement, title, decimals | 16:9 9:16 | 5 s |
| `remocn/block-city` | Ciudad de bloques (barras 3D) | A 3D grid of blocks rises like a city skyline while +340% renders counts up | prefix, suffix, caption, value | 16:9 9:16 | 8.33 s |
| `remocn/bracket-focus` | Cifra entre corchetes | Viewfinder brackets fly in and snap tight around a big value over a dotted grid, with a tag chip. | subject, tag | 16:9 9:16 | 4 s |
| `remocn/branch-tree` | Árbol de ramas | A tree branches level by level from one root into many leaves, then lands the leaf count in big type. | title, rootLabel, depth | 16:9 9:16 | 4.33 s |
| `remocn/bubble-pack` | Burbujas agrupadas | Packed bubbles for categories grow around one big gradient bubble reading 420 | highlight | 16:9 9:16 | 5 s |
| `remocn/candle-rally` | Velas en alza | Candlesticks rally past a prior high as 'ALL-TIME HIGH' lands beside a price tag | symbol, headline, headline2, price, prevHigh | 16:9 | 5.33 s |
| `remocn/cell-divide` | Células que se dividen | A grid of dots doubles by cell division up to a count of 64 | label, generations | 16:9 9:16 | 5.5 s |
| `remocn/chart-morph` | Gráfico que cambia de tipo | A segmented ring unrolls into bars, tips into columns, then collapses into an area line chart ending on 46k. | suffix | 16:9 9:16 | 6.07 s |
| `remocn/clock-sweep` | Barrido de reloj | A clock hand sweeps a glowing wedge as the line From idea to video in 4 minutes appears | minutes | 16:9 9:16 | 5 s |
| `remocn/contribution-heatmap` | Mapa de contribuciones | A pixel heatmap fills in under a counter rolling up to 12,480 renders | label, value, weeks | 16:9 9:16 | 5 s |
| `remocn/countdown` | Cuenta regresiva | A monumental countdown numeral inside a ring resolves into a Live lockup | finalLabel, caption, indicator, from, beat | 16:9 9:16 | 4.33 s |
| `remocn/crosshair-lock` | Mira que fija una cifra | A crosshair locks onto the peak of a dot plot and calls out 2.4k per minute | label, value, x, y | 16:9 9:16 | 4 s |
| `remocn/cut-stat` | Cifra cortada | A blue bar graph wipes upward beside a big minus 44% caption, 'less time to a finished cut' | prefix, suffix, label, caption, fromLabel, toLabel, value, decimals | 16:9 9:16 | 3.83 s |
| `remocn/distribution-shift` | Distribución que se corre | A latency distribution curve collapses left while 120ms and -86% appear | unit, label, before, after | 16:9 9:16 | 5.67 s |
| `remocn/dot-globe` | Globo de puntos | A dotted globe spins while arcs fly between cities and a counter ticks up with each landing. | prefix, suffix, count | 16:9 9:16 | 7 s |
| `remocn/dot-map` | Mapa de puntos | A dotted world map lights up city by city while a counter rises to its final value. | label, count | 16:9 9:16 | 4.5 s |
| `remocn/dumbbell-shift` | Gráfico de mancuernas (antes y después) | Dumbbell rows slide their before and after dots apart, with a +16 summary | beforeLabel, afterLabel | 16:9 9:16 | 5.5 s |
| `remocn/flow-arrow` | Flecha de flujo | A dotted gradient arrow zigzags upward beside a 3x growth stat | metric, label | 16:9 9:16 | 5.17 s |
| `remocn/fraction-split` | Fracción que se divide | A bar of eight boxes splits into halves, quarters and eighths, then leaves one filled under a headline. | line, highlight | 16:9 9:16 | 5.83 s |
| `remocn/free-as-in` | Precio cero | A big word is glossed line by line, each new line pushing the last one up. | word | 16:9 9:16 | 5 s |
| `remocn/fuchidori-count` | Conteo con contorno (fuchidori) | A sticker-style counter whose digits gain stacked red outline borders, landing on 4,096 | prefix, suffix, label, value, from, maxBorders | 16:9 | 4 s |
| `remocn/galton-stack` | Tablero de Galton | Dots fall through a Galton board into a bell curve, marked at 95% | label, markerLabel, count, marker | 16:9 9:16 | 5.83 s |
| `remocn/gear-shift` | Cambio de marcha | A big 42 shifts up through numbered gear steps on a teal panel with a caption | prefix, suffix, label, value, from, decimals, gears | 16:9 9:16 | 4 s |
| `remocn/grid-snap-poster` | Afiche de grilla con cifra | A poster layout snaps element by element across a column grid, from number to headline to body to logo. | title, number, body, name | 16:9 9:16 | 5 s |
| `remocn/growth-line` | Curva de crecimiento | An exponential growth curve draws through milestones to a 100k endpoint | value, label, steepness | 16:9 9:16 | 6 s |
| `remocn/hatch-shade` | Barras con rayado | A serif number is shaded in with pen-drawn hatch lines in three passes, then outlined and captioned. | value, caption | 16:9 9:16 | 5.17 s |
| `remocn/hex-fill` | Relleno hexagonal | A honeycomb of hexagons fills with gradient cells around a ring up to a percentage reading. | label, value, rings | 16:9 9:16 | 4.67 s |
| `remocn/ipo-open` | Apertura en bolsa | A huge ticker symbol opens on a bell as the first trade price races up with a percent-change chip. | symbol, label, openTime, name, ipoPrice, openPrice | 16:9 | 4.67 s |
| `remocn/launch-date` | Fecha de lanzamiento | A calendar month draws itself, days sweep on and the launch date glows in a ring | label, order | 16:9 9:16 | 6.5 s |
| `remocn/level-up` | Subida de nivel | A segmented XP bar fills from flying chips, bursts into a LEVEL UP call, rolls the level digit, then shows a stat. | title, level, startXp, maxXp | 16:9 9:16 | 4.67 s |
| `remocn/line-cascade` | Cascada de líneas | A large figure is drawn from cascading gradient lines that pile up and snap into place, with a caption. | value, caption | 16:9 9:16 | 5 s |
| `remocn/log-rescale` | Escala que pasa a logarítmica | A bar chart rescales to a log axis so the final 2.4M bar stands out | title | 16:9 9:16 | 5 s |
| `remocn/measure-dim` | Cota de medida | A gradient bar is measured by dimension lines as 184 fps overtakes 60 fps | label, value, before, beforeLabel | 16:9 9:16 | 4.33 s |
| `remocn/module-count` | Conteo de módulos | A block-pixel number snaps through stepped values on a gridded ground, then a short caption fades in. | prefix, suffix, label, value, from, steps | 16:9 9:16 | 4.33 s |
| `remocn/moire-reveal` | Revelado con moiré | A large figure resolves out of a rotating moire line pattern and locks sharp, with a small pill caption. | value, caption, shape | 16:9 9:16 | 5 s |
| `remocn/number-split` | Número que se divide | A big total splits down a bracket into colored bars, each with its own count and label. | total, label | 16:9 9:16 | 5 s |
| `remocn/off-the-charts` | Fuera de escala | Quarterly bars climb until the last one breaks its axis and overshoots the target at 260% | unit, targetLabel, caption, target, max | 16:9 | 4.67 s |
| `remocn/pixel-bars` | Barras de píxeles | LED-style pixel bars climb, the last column lighting orange and blue to +64% | label, metric | 16:9 | 3.83 s |
| `remocn/price-page` | Página de precios | A list of fine-print pricing lines drops away one by one until a huge price and a note remain. | label, price, note | 16:9 9:16 | 6 s |
| `remocn/quadrant-plot` | Gráfico de cuadrantes | Competitors scatter on a quadrant plot and the Remocn marker lands in the best corner | — | 16:9 9:16 | 4.67 s |
| `remocn/radar-compare` | Comparación en radar | A radar polygon for Remocn grows over a competitor outline next to the name and tagline | brandLabel, competitorLabel | 16:9 9:16 | 5.5 s |
| `remocn/radial-bars` | Barras radiales | Bars around a dial sweep up to a peak while the center figure counts up with a label. | value, label | 16:9 9:16 | 5 s |
| `remocn/raster-paint` | Pintado por trama | A pixelated figure is painted tile by tile in warm to blue colors as a scan line crosses it. | title, label | 16:9 9:16 | 4 s |
| `remocn/ridgeline` | Gráfico de crestas | Stacked ridgeline distributions per year, the latest one lit in gradient with a 2.6x stat | highlightLabel, value, caption, axisLabel | 16:9 9:16 | 5 s |
| `remocn/roman-edition` | Edición en números romanos | A giant Roman numeral counts up on a colored band under an edition header, then a tagline lands. | eyebrow, tagline, showNumber, value, from | 16:9 9:16 | 5.33 s |
| `remocn/row-count` | Conteo por filas | A big number rolls up across stacked ruled rows, adding a row at each thousands group. | prefix, label, value, from | 16:9 9:16 | 4.33 s |
| `remocn/sankey-flow` | Diagrama de Sankey | Flows from several sources merge into one target block that reads 12.4k | target, label | 16:9 9:16 | 4.67 s |
| `remocn/shape-pack` | Formas agrupadas | Colored tiles drop in and pack into a poster grid, then one block locks in a stat with a label. | suffix, label, value, decimals | 16:9 9:16 | 5 s |
| `remocn/share-donut` | Rosca de participación | A gradient donut sweeps around to 38% with competitor shares labeled outside | highlight | 16:9 9:16 | 4.67 s |
| `remocn/single-stroke` | Cifra de un trazo | A giant 27 drawn in single strokes sits beside a coral 'Mar' panel and a demo-day line | value, unit, label | 16:9 9:16 | 4 s |
| `remocn/slim-count` | Conteo fino | A slim outlined numeral counts down as a wavy fill drains out of it, beside a condensed caption. | prefix, suffix, label, value, from, decimals | 16:9 | 4 s |
| `remocn/slope-chart` | Gráfico de pendientes | A slope chart draws before/after lines, the hero line rising to a 6.8x stat | value, label, beforeLabel, afterLabel | 16:9 9:16 | 5 s |
| `remocn/sparkline-thread` | Hilo de sparkline | A glowing sparkline climbs to a point while +212% counts up beside it | metric, label | 16:9 | 5 s |
| `remocn/spec-sheet` | Ficha técnica | A spec table with hairline rows reveals values in turn, then one row expands to feature its value. | title, name, highlight | 16:9 9:16 | 4.67 s |
| `remocn/speed-trap` | Radar de velocidad | A speed readout locks on 348 km/h over a segmented bar with last year's marker and delta | unit, banner, previousLabel, comparison, label, value, previous, max | 16:9 9:16 | 3.83 s |
| `remocn/split-flash` | Destello partido | A lap-time clock freezes on its final value, flashing a purple bar and a minus delta | time, delta, label, flashLabel | 16:9 9:16 | 3.2 s |
| `remocn/spring-bars` | Barras con resorte | Bars spring up with overshoot, one gradient bar highlighted under a 3.4x stat | value, caption | 16:9 | 5.33 s |
| `remocn/stacked-shift` | Barras apiladas que cambian | A stacked share bar shifts over the years until the logo series reaches 52% | caption, highlight | 16:9 9:16 | 5.93 s |
| `remocn/stat-inline` | Cifra en línea | A large figure appears alone, then slides into place inside a sentence as the other words rise in. | value, text, label, align | 16:9 9:16 | 4.33 s |
| `remocn/stat-rail` | Riel de cifras | A headline card shrinks over scenery while a rail of stats steps through on the left. | tagline | 16:9 9:16 | 4.8 s |
| `remocn/streamgraph` | Gráfico de flujo (streamgraph) | Flowing stacked layers draw across the frame and settle into a 48% share | label, highlight | 16:9 9:16 | 5 s |
| `remocn/stripe-count` | Conteo en franjas | A figure counts up on a bold full-bleed color field as stripes fill its outline, under a caption band. | prefix, suffix, label, value, from, stripes | 16:9 9:16 | 4.33 s |
| `remocn/the-tab` | La cuenta | A receipt of dotted-leader lines prices every item the same, then lands a total line. | price, totalLabel, total | 16:9 9:16 | 5.67 s |
| `remocn/time-breakdown` | Desglose de tiempo | A segmented time bar shrinks while 56% less time per video counts up | title, beforeLabel, afterLabel, caption | 16:9 9:16 | 5.5 s |
| `remocn/treemap-split` | Treemap que se divide | A treemap splits into category tiles, the biggest tile in gradient with a 38% label | — | 16:9 9:16 | 5.83 s |
| `remocn/unit-grid` | Grilla de unidades | A grid of dots lights up a share of them beside a stat line and caption. | caption, total, highlighted | 16:9 9:16 | 4.33 s |
| `remocn/uptime-strip` | Franja de disponibilidad | A strip of ticks fills in green with a few incident bars, then an uptime figure types out beside an italic word. | value, label, days | 16:9 | 4.33 s |
| `remocn/version-hero` | Número de versión protagonista | A chrome numeral is built from stacked slices, docks inside a glowing disc, and a label lands beneath. | version, name, label | 16:9 | 5 s |
| `remocn/versus-split` | Comparación uno contra otro | A diagonal split frames Remocn against the old way with stat rows for time, cost and rounds | away, homeLabel, awayLabel | 16:9 | 3.5 s |
| `remocn/waterfall-chart` | Gráfico de cascada | A revenue waterfall steps through gains and losses into a gradient total of $84k MRR | totalLabel, title | 16:9 | 5 s |
