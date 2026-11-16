# Bloques de la isla: Cifras, contadores y gráficos

121 bloques probados en Syka. Elegí por "Usar cuando"; la ficha completa (props, evitarCuando, needs) está en catalog.json con el mismo id. Copiá los `needs` a `bloques/` del proyecto y montalo con id, start, end y props (syka-html-motion, sección blocks).

La columna "Toma del proyecto" nombra los textos y datos que le pasás por props; lo que no le pases muestra el ejemplo, en inglés. "Mínimo" es lo que dura a velocidad normal: si la escena es más corta, pasale `velocidad` a la caja (12 s en 10 s: `velocidad={1.2}`); si es más larga, queda quieto en su último cuadro.

| id | Qué es | Usar cuando | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/abacus-count` | Conteo en ábaco | A usage-stat beat where a number such as renders this week is counted up on abacus rods before it appears in big type. | label, value | 16:9 9:16 | 5.5 s |
| `remocn/activity-rings` | Anillos de actividad | A monthly or quarterly recap beat where three usage metrics all beat their goals at once. | title | 16:9 9:16 | 4.33 s |
| `remocn/area-compare` | Comparación de áreas | A size or footprint claim, such as a bundle shrinking from 1200 KB to 84 KB, where area makes it obvious. | label, before, after, unit, verdict, shape, beforeValue, afterValue | 16:9 9:16 | 5 s |
| `remocn/balance-beam` | Balanza de comparación | A value claim where one thing outweighs a pile of costs, such as hours, tools and revisions. | accentLabel, title, subtitle | 16:9 9:16 | 5.83 s |
| `remocn/beat-count` | Conteo al ritmo | A beat-synced number reveal where the figure steps up in time with a track and squashes on every kick. | prefix, suffix, label, value, from, beats, bpm, decimals | 16:9 9:16 | 5.33 s |
| `remocn/beeswarm` | Gráfico de enjambre | A distribution comparison where many individual dots show a before and after, such as 3.4 versus 10.6. | axisLabel, totalLabel, count, tickStep | 16:9 9:16 | 5 s |
| `remocn/benchmark-race` | Carrera de benchmarks | A performance claim where your product finishes a benchmark first and the multiplier lands above the lanes. | unit, statement, title, decimals | 16:9 9:16 | 5 s |
| `remocn/block-city` | Ciudad de bloques (barras 3D) | A growth beat where one big percentage should land after a cinematic flyover of a skyline. | prefix, suffix, caption, value | 16:9 9:16 | 8.33 s |
| `remocn/bracket-focus` | Cifra entre corchetes | A metric that should feel measured or captured, such as render time or latency. | subject, tag | 16:9 9:16 | 4 s |
| `remocn/branch-tree` | Árbol de ramas | A beat about variety or combinations, such as one component becoming dozens of variants. | title, rootLabel, depth | 16:9 9:16 | 4.33 s |
| `remocn/bubble-pack` | Burbujas agrupadas | A beat showing what a product is used for, where one category clearly dominates the others. | highlight | 16:9 9:16 | 5 s |
| `remocn/calendar-pick` | Fecha marcada en calendario | A launch-date beat where a month grid fades in, a cursor clicks one day and an event label with a time range is typed into it. | title, month, year, timeRange, eventLabel, firstWeekday, daysInMonth, today | 16:9 9:16 | 5.6 s |
| `remocn/candle-rally` | Velas en alza | A milestone beat for a record, such as an all-time high in usage, revenue or growth. | symbol, headline, headline2, price, prevHigh | 16:9 | 5.33 s |
| `remocn/carry-count` | Suma con acarreo | A usage-stat beat where a number climbs in chunks and a small disc visibly carries a 1 into the next column. | label, value, from, steps | 16:9 9:16 | 5 s |
| `remocn/cell-divide` | Células que se dividen | A doubling or exponential-growth beat where one dot divides into 2, 4, 8 up to 64 while the count rolls beside it. | label, generations | 16:9 9:16 | 5.5 s |
| `remocn/chart-morph` | Gráfico que cambia de tipo | A data reveal where the same numbers should visibly transform from a ring into a trend chart. | suffix | 16:9 9:16 | 6.07 s |
| `remocn/chevron-run` | Fila de chevrones | A growth stat, such as a percentage increase, that deserves an upward, momentum-driven entrance. | value, caption | 16:9 9:16 | 4.67 s |
| `remocn/churn-count` | Conteo de bajas | A huge-figure beat where a counter races up and the changing digits flash thin and blue before settling at full weight. | label, value, from | 16:9 | 4.33 s |
| `remocn/clock-sweep` | Barrido de reloj | A time-saved beat such as 'from idea to video in 4 minutes' where a clock hand sweeps a glowing wedge to the number of minutes. | minutes | 16:9 9:16 | 5 s |
| `remocn/combo-counter` | Contador de combo | A feature-rundown beat where each capability slams in as a hit and a combo meter climbs to 'PERFECT'. | nada: textos fijos en inglés | 16:9 9:16 | 4.4 s |
| `remocn/compact-stat` | Cifra compacta | A big total, such as frames rendered, that should be shortened to a headline form like 1.2M on screen. | prefix, label, value, decimals | 16:9 9:16 | 4.33 s |
| `remocn/concentric-scale` | Escala concéntrica | A scale story that jumps by orders of magnitude, such as one user to a hundred thousand. | nada: textos fijos en inglés | 16:9 9:16 | 5.83 s |
| `remocn/contribution-heatmap` | Mapa de contribuciones | A usage or activity beat where a year of daily cells fills in like a contribution graph before the total lands. | label, value, weeks | 16:9 9:16 | 5 s |
| `remocn/core-sum` | Suma central | A scale claim where parallel pieces, such as cores or workers, each count up and then merge row by row into one huge total. | prefix, suffix, label, partLabel, value, parts | 16:9 9:16 | 5 s |
| `remocn/countdown` | Cuenta regresiva | An opening beat that counts 3, 2, 1 in monumental numerals and lands on 'Live' or a product name. | finalLabel, caption, indicator, from, beat | 16:9 9:16 | 4.33 s |
| `remocn/crosshair-lock` | Mira que fija una cifra | A beat that calls out one peak or outlier on a dot plot with a precise readout. | label, value, x, y | 16:9 9:16 | 4 s |
| `remocn/cut-stat` | Cifra cortada | A time-saved or cost-cut claim where a bar graph visibly shrinks beside the percentage. | prefix, suffix, label, caption, fromLabel, toLabel, value, decimals | 16:9 9:16 | 3.83 s |
| `remocn/diminuendo` | Cifras que bajan | A huge-number beat where the figure grows as it climbs and each trailing digit group is drawn smaller and quieter than the last. | prefix, suffix, label, separator, value, from, ratio | 16:9 9:16 | 4 s |
| `remocn/distribution-shift` | Distribución que se corre | A latency or load-time beat where a wide distribution visibly collapses to a faster one. | unit, label, before, after | 16:9 9:16 | 5.67 s |
| `remocn/domino-run` | Fila de dominós | A compounding or chain-reaction story, such as one small step leading to a 10x result. | value, caption, count | 16:9 9:16 | 5.5 s |
| `remocn/dot-globe` | Globo de puntos | A global-reach beat, such as countries served, where each arc represents a new market. | prefix, suffix, count | 16:9 9:16 | 7 s |
| `remocn/dot-map` | Mapa de puntos | A coverage beat, such as countries or regions served, shown as points lighting up across a map. | label, count | 16:9 9:16 | 4.5 s |
| `remocn/dot-sort` | Puntos que se ordenan | A share-of-choice beat where hundreds of dots sort into rows and the winning row is largest, such as 41%. | highlight | 16:9 9:16 | 5 s |
| `remocn/dumbbell-shift` | Gráfico de mancuernas (antes y después) | A before-and-after beat across several categories, where each row's dots slide apart. | beforeLabel, afterLabel | 16:9 9:16 | 5.5 s |
| `remocn/figure-reels` | Rodillos de cifras | A funding or milestone announcement where a figure should land between rows of product imagery. | prefix, suffix, label, from, to | 16:9 9:16 | 5 s |
| `remocn/figure-to-label` | De la cifra a la etiqueta | A valuation or revenue announcement where the figure should turn into the word that names it. | value, word, eyebrow | 16:9 9:16 | 4.6 s |
| `remocn/flash-count` | Conteo con destello | A photo-flavoured number reveal where the count races up and a camera flash pops on the final value. | prefix, suffix, label, eyebrow, value, from, decimals, flashAt | 16:9 9:16 | 4 s |
| `remocn/flow-arrow` | Flecha de flujo | A growth stat such as 3x where an upward dotted arrow should carry the energy. | metric, label | 16:9 9:16 | 5.17 s |
| `remocn/fraction-split` | Fracción que se divide | A speed or efficiency claim such as 1/8 the time, where the fraction itself is the visual. | line, highlight | 16:9 9:16 | 5.83 s |
| `remocn/free-as-in` | Precio cero | A pricing or openness beat where one word needs several short qualifications. | word | 16:9 9:16 | 5 s |
| `remocn/fuchidori-count` | Conteo con contorno (fuchidori) | A sticker-style stat beat where a number counts up and gains a stacked outline border each time it passes a power of ten. | prefix, suffix, label, value, from, maxBorders | 16:9 | 4 s |
| `remocn/galton-stack` | Tablero de Galton | A reliability or speed claim, such as 95% of renders under 2s, backed by a visible bell curve. | label, markerLabel, count, marker | 16:9 9:16 | 5.83 s |
| `remocn/gear-shift` | Cambio de marcha | A speed or momentum beat where a number accelerates through numbered gear steps, getting heavier and larger with each shift. | prefix, suffix, label, value, from, decimals, gears | 16:9 9:16 | 4 s |
| `remocn/grid-snap-poster` | Afiche de grilla con cifra | A version or release announcement laid out like a poster, with a giant number and a headline. | title, number, body, name | 16:9 9:16 | 5 s |
| `remocn/growth-line` | Curva de crecimiento | A growth story where a curve draws through milestones to a big endpoint such as 100k. | value, label, steepness | 16:9 9:16 | 6 s |
| `remocn/hatch-shade` | Barras con rayado | An editorial or paper-craft stat where the number should look engraved rather than typed. | value, caption | 16:9 9:16 | 5.17 s |
| `remocn/hex-fill` | Relleno hexagonal | A percentage stat, such as cache hit rate, where the filled share of a grid is the visual. | label, value, rings | 16:9 9:16 | 4.67 s |
| `remocn/high-score` | Récord | A launch beat that frames shipping as beating the old record, with a player climbing an arcade leaderboard to the top slot. | player, title, flash, playerScore | 16:9 9:16 | 5.5 s |
| `remocn/ipo-open` | Apertura en bolsa | A launch-day or funding beat dressed as a market open, with a ticker, a bell and a first-trade price. | symbol, label, openTime, name, ipoPrice, openPrice | 16:9 | 4.67 s |
| `remocn/launch-date` | Fecha de lanzamiento | A date-announcement beat where a calendar month draws itself, the launch day lights up and the date resolves into a clean numeric lockup. | label, order | 16:9 9:16 | 6.5 s |
| `remocn/lean-count` | Conteo inclinado | A benchmark beat where a multiplier like 3.2x lands as the headline result of the video. | prefix, suffix, label, value, from, decimals, lean, steps | 16:9 9:16 | 4.33 s |
| `remocn/level-up` | Subida de nivel | A gaming-flavoured launch beat that frames a major release as a level-up. | title, level, startXp, maxXp | 16:9 9:16 | 4.67 s |
| `remocn/line-cascade` | Cascada de líneas | A hero number beat where the figure should feel built from raw material rather than faded in. | value, caption | 16:9 9:16 | 5 s |
| `remocn/live-ticker` | Cotización en vivo | A usage-scale beat where a giant counter ticks up in real time while a feed of customer pills streams in and is absorbed by the number. | unit, name, kicker, value | 16:9 9:16 | 5 s |
| `remocn/log-rescale` | Escala que pasa a logarítmica | A growth story whose last value is orders of magnitude bigger than the first, such as 340 to 2.4M. | title | 16:9 9:16 | 5 s |
| `remocn/lumen-count` | Conteo luminoso | A hero beat where one big metric, such as a component or user count, should glow on a dark stage. | suffix, label, eyebrow, value, from | 16:9 9:16 | 4 s |
| `remocn/magnitude-push` | Empuje de magnitud | A scale claim like 1000x or 10,000 where the number of digits is the point. | value, suffix, label | 16:9 9:16 | 4.33 s |
| `remocn/measure-dim` | Cota de medida | A performance beat where your frame rate or speed is drawn as a bar and measured with technical dimension lines against the old figure. | label, value, before, beforeLabel | 16:9 9:16 | 4.33 s |
| `remocn/module-count` | Conteo de módulos | A playful or retro stat beat where the digits should read as LED-style modules on a grid. | prefix, suffix, label, value, from, steps | 16:9 9:16 | 4.33 s |
| `remocn/moire-reveal` | Revelado con moiré | A speed-up claim like 10x that should resolve out of visual noise. | value, caption, shape | 16:9 9:16 | 5 s |
| `remocn/mvp-card` | Tarjeta de jugador destacado | A community or contributor spotlight styled like a sports award card. | title, kicker, event, role, number | 16:9 9:16 | 3.5 s |
| `remocn/number-mosaic` | Mosaico de números | A milestone beat, such as total renders or users, where the figure should emerge from a sea of data. | value, label, name | 16:9 9:16 | 4.67 s |
| `remocn/number-split` | Número que se divide | A catalog or library count that should break down into categories. | total, label | 16:9 9:16 | 5 s |
| `remocn/off-the-charts` | Fuera de escala | A quarterly results beat where the last bar blows past a target line, such as 260% of plan. | unit, targetLabel, caption, target, max | 16:9 | 4.67 s |
| `remocn/packed-count` | Conteo apretado | A large audience number, such as views, replays or downloads, that should gain a digit at a time. | prefix, suffix, label, value, from | 16:9 9:16 | 4.33 s |
| `remocn/pitch-over` | Curva que se inclina | A measured value, such as frames rendered or seconds saved, that should feel gauged against a scale. | prefix, suffix, label, value, from, decimals | 16:9 9:16 | 4 s |
| `remocn/pixel-bars` | Barras de píxeles | A short growth beat in a retro LED style, where the last column passes the rest and lands a stat. | label, metric | 16:9 | 3.83 s |
| `remocn/plus-open` | Más que se abre | A transition from a count such as 150 updates into the first line of a release recap. | value, label, next | 16:9 9:16 | 5 s |
| `remocn/point-hop` | Punto que salta | A latency or performance claim where unit scaling, such as seconds to microseconds, is the story. | unit, label, value | 16:9 | 5 s |
| `remocn/press-stat` | Cifra impresa | A single percentage-improvement claim such as edit time down 73 percent. | before, prefix, suffix, value, from | 16:9 9:16 | 4 s |
| `remocn/price-page` | Página de precios | A pricing beat that joins to the message that the product is free or simple. | label, price, note | 16:9 9:16 | 6 s |
| `remocn/price-slate` | Pizarra de precios | A pricing reveal where the new price should land with a spin and a gradient sweep. | price, was, lead, note, availability, product, name | 16:9 9:16 | 4.67 s |
| `remocn/quadrant-plot` | Gráfico de cuadrantes | A positioning beat that places competitors on a two-axis map and then lands your product in the best corner. | nada: textos fijos en inglés | 16:9 9:16 | 4.67 s |
| `remocn/radar-compare` | Comparación en radar | A feature-comparison beat where your product's strengths bulge past a competitor's outline on a six-axis radar. | brandLabel, competitorLabel | 16:9 9:16 | 5.5 s |
| `remocn/radial-bars` | Barras radiales | Usage by hour or by day where the peak is the headline. | value, label | 16:9 9:16 | 5 s |
| `remocn/rank-climb` | Subida de puesto | A launch-day beat showing the product reaching the top of a ranking. | brand, eyebrow, caption, from, to | 16:9 9:16 | 5.83 s |
| `remocn/raster-paint` | Pintado por trama | A big multiplier such as 10x that should feel like it is being rendered on screen. | title, label | 16:9 9:16 | 4 s |
| `remocn/res-climb` | Subida de resolución | A beat about quality, scale or fidelity where the number should literally sharpen into focus. | value, label, eyebrow | 16:9 9:16 | 3.83 s |
| `remocn/ridgeline` | Gráfico de crestas | A before-and-after story across several periods, where the latest distribution should stand out. | highlightLabel, value, caption, axisLabel | 16:9 9:16 | 5 s |
| `remocn/roman-edition` | Edición en números romanos | A numbered edition such as a launch week or release series shown as a numeral. | eyebrow, tagline, showNumber, value, from | 16:9 9:16 | 5.33 s |
| `remocn/row-count` | Conteo por filas | A very large figure, such as millions of frames rendered, where the digit groups themselves are part of the story. | prefix, label, value, from | 16:9 9:16 | 4.33 s |
| `remocn/ruler-scrub` | Regla que se recorre | A year or version reveal where a ruler scrubs past ticks and decelerates until the headline number, such as 2026, lands in the centre. | format, label, from, to, step | 16:9 9:16 | 5 s |
| `remocn/sankey-flow` | Diagrama de Sankey | A beat showing several sources or channels merging into one outcome, such as total videos rendered. | target, label | 16:9 9:16 | 4.67 s |
| `remocn/shape-pack` | Formas agrupadas | A poster-style stat beat with a collage look. | suffix, label, value, decimals | 16:9 9:16 | 5 s |
| `remocn/share-donut` | Rosca de participación | A market-share or usage-share beat where one slice, such as 38%, is the headline. | highlight | 16:9 9:16 | 4.67 s |
| `remocn/shot-clock` | Reloj de posesión | A deadline beat framed as a basketball shot clock that counts down, turns red for tenths and ends on a buzzer with 'Shipped'. | title, subtitle, label, period, alarm, from, tenthsBelow | 16:9 9:16 | 5.5 s |
| `remocn/single-stroke` | Cifra de un trazo | A date or number reveal where a giant numeral is drawn in a single pen stroke on a teal field beside a coloured panel. | value, unit, label | 16:9 9:16 | 4 s |
| `remocn/slim-count` | Conteo fino | A countdown of work removed, such as keyframes or hours left to do by hand, ending on zero. | prefix, suffix, label, value, from, decimals | 16:9 | 4 s |
| `remocn/slope-chart` | Gráfico de pendientes | A before-and-after beat across two time points where one line climbs far above the rest. | value, label, beforeLabel, afterLabel | 16:9 9:16 | 5 s |
| `remocn/smash-count` | Conteo con golpe | A punchy stat reveal where the number should feel slammed into place, such as scenes made or shipped. | prefix, suffix, label, value, from, cuts | 16:9 9:16 | 4 s |
| `remocn/sparkline-thread` | Hilo de sparkline | A compact growth beat where a glowing trend line ends on a point and a +% stat counts up. | metric, label | 16:9 | 5 s |
| `remocn/spec-sheet` | Ficha técnica | A beat listing product facts such as resolution, frame rate and license. | title, name, highlight | 16:9 9:16 | 4.67 s |
| `remocn/speed-trap` | Radar de velocidad | A performance beat where a top-speed style readout locks on your headline number against last year's mark. | unit, banner, previousLabel, comparison, label, value, previous, max | 16:9 9:16 | 3.83 s |
| `remocn/split-flash` | Destello partido | A record-time beat where a lap-style clock races and freezes on a final value, then flashes a purple 'Fastest lap' band. | time, delta, label, flashLabel | 16:9 9:16 | 3.2 s |
| `remocn/spring-bars` | Barras con resorte | A comparison beat where one bar should win, such as the stiffest or strongest option of several. | value, caption | 16:9 | 5.33 s |
| `remocn/stacked-shift` | Barras apiladas que cambian | A market-share story across years where one series grows until it leads, such as 52%. | caption, highlight | 16:9 9:16 | 5.93 s |
| `remocn/stat-inline` | Cifra en línea | A statement stat such as Builders shipped 12,480 launch videos, where the number must stay in context. | value, text, label, align | 16:9 9:16 | 4.33 s |
| `remocn/stat-rail` | Riel de cifras | A proof beat with up to four stats stepping through next to a headline and a photo. | tagline | 16:9 9:16 | 4.8 s |
| `remocn/stat-sequence` | Secuencia de cifras | A social-proof beat of two to four headline numbers. | name, eyebrow, beat | 16:9 9:16 | 5.67 s |
| `remocn/streamgraph` | Gráfico de flujo (streamgraph) | A trend beat with several layers over time where one layer swells into the headline share. | label, highlight | 16:9 9:16 | 5 s |
| `remocn/stripe-count` | Conteo en franjas | A loud, brand-colored stat beat where the whole frame becomes the accent color. | prefix, suffix, label, value, from, stripes | 16:9 9:16 | 4.33 s |
| `remocn/studio-reflection` | Cifra con reflejo de estudio | A product-shot style hero number such as the size of a library. | value, label, eyebrow | 16:9 9:16 | 4 s |
| `remocn/t-minus` | Cuenta T menos | A release-day beat framed as a mission countdown: a T-minus clock ticks to zero and 'LIFTOFF' slams in over a sunrise glow. | title, subtitle, stage, status, from, beat | 16:9 9:16 | 5 s |
| `remocn/tall-count` | Conteo alto | A percentage-gain headline such as +240 percent. | prefix, suffix, label, value, from, decimals | 16:9 9:16 | 4 s |
| `remocn/tally-marks` | Palitos de conteo | A paper or hand-made beat where a big count should be earned one stroke at a time. | label, value, rows, groupsPerRow | 16:9 9:16 | 6 s |
| `remocn/the-tab` | La cuenta | A what-you-get beat where every included item carries the same price, such as zero. | price, totalLabel, total | 16:9 9:16 | 5.67 s |
| `remocn/thin-slab` | Losa fina | A time-saved beat that squeezes a thick slab for the old duration down to a thin one for the new duration while the number counts across. | title | 16:9 9:16 | 4.5 s |
| `remocn/thread-weave` | Tejido de hilos | A craft-flavoured beat where a figure should look built row by row. | value, caption, motif | 16:9 9:16 | 5.83 s |
| `remocn/ticker-tape` | Cinta de cotizaciones | A funding, valuation or growth moment told as a market quote. | symbol, price, name, change | 16:9 9:16 | 5 s |
| `remocn/time-breakdown` | Desglose de tiempo | A time-saved claim where the segments of a workflow, such as editing, rendering and export, visibly shrink. | title, beforeLabel, afterLabel, caption | 16:9 9:16 | 5.5 s |
| `remocn/timer-duel` | Duelo de cronómetros | A speed-comparison beat where two stopwatches start together and the faster one stops first, with a big multiplier left on screen. | beforeLabel, afterLabel, before, after | 16:9 9:16 | 5.67 s |
| `remocn/times-turn` | Giro de tiempos | A multiplier claim such as 3x, where a percent sign flips into a times sign. | value, before, label | 16:9 | 4.33 s |
| `remocn/timing-tower` | Torre de tiempos | A we-moved-up-the-ranking beat with a motorsport feel. | code, interval, intervalLabel, lap, laps | 16:9 | 5.5 s |
| `remocn/treemap-split` | Treemap que se divide | A catalog or usage breakdown where one category, such as 38%, is the headline and the rest are context. | nada: textos fijos en inglés | 16:9 9:16 | 5.83 s |
| `remocn/unit-grid` | Grilla de unidades | A one in three or 33 percent claim shown as a countable share of dots. | caption, total, highlighted | 16:9 9:16 | 4.33 s |
| `remocn/uptime-strip` | Franja de disponibilidad | A reliability beat for an API, hosting or infrastructure product. | value, label, days | 16:9 | 4.33 s |
| `remocn/version-hero` | Número de versión protagonista | A release announcement where the version number is the hero. | version, name, label | 16:9 | 5 s |
| `remocn/versus-split` | Comparación uno contra otro | A head-to-head beat that pits the product against the old way on a diagonal split with a tale-of-the-tape of time, cost and effort. | away, homeLabel, awayLabel | 16:9 | 3.5 s |
| `remocn/waterfall-chart` | Gráfico de cascada | A revenue or metric bridge where gains and losses step from a start value to a total, such as $84k MRR. | totalLabel, title | 16:9 | 5 s |
| `remocn/weight-cut` | Bajada de peso | A size or weight stat, such as kilobytes saved, where the type itself should get lighter as the number shrinks. | prefix, suffix, eyebrow, label, value, from, decimals, lightWeight | 16:9 | 4 s |
| `remocn/zero-stretch` | Cero que se estira | A count claim such as 200 components, where the unit word sits inside the number. | value, label, caption | 16:9 9:16 | 4.5 s |
