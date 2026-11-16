# Bloques de la isla: Interfaz

32 bloques probados en Syka. Elegí por "Usar cuando"; la ficha completa (props, evitarCuando, needs) está en catalog.json con el mismo id. Copiá los `needs` a `bloques/` del proyecto y montalo con id, start, end y props (syka-html-motion, sección blocks).

La columna "Toma del proyecto" nombra los textos y datos que le pasás por props; lo que no le pases muestra el ejemplo, en inglés. "Mínimo" es lo que dura a velocidad normal: si la escena es más corta, pasale `velocidad` a la caja (12 s en 10 s: `velocidad={1.2}`); si es más larga, queda quieto en su último cuadro.

| id | Qué es | Usar cuando | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/achievement-pop` | Achievement Pop | A milestones or gamification beat showing a user unlocking several achievements in sequence. | nada: textos fijos en inglés | 16:9 9:16 | 5 s |
| `remocn/animated-bar-chart` | Gráfico de barras animado | Showing comparative categorical metrics in a product demo — feature usage, plan distribution, benchmark scores. | gap, staggerFrames | 16:9 9:16 | 3 s |
| `remocn/animated-line-chart` | Gráfico de líneas animado | Showing growth or trend over time — revenue curve, DAU climb, error-rate drop. | strokeWidth, showDot | 16:9 9:16 | 3 s |
| `remocn/border-beam` | Haz que recorre el borde | A version or release announcement card that should feel premium and lit from the edge. | title, description, command, showLogo | 16:9 9:16 | 6 s |
| `remocn/card-fan` | Abanico de tarjetas | Presenting a handful of formats, templates or plans as a hand of cards with one highlighted. | title, caption, pick | 16:9 9:16 | 4.4 s |
| `remocn/card-push-line` | Fila de tarjetas que se empujan | An AI product beat that pairs a short headline with the prompt box it describes, such as a promise followed by proof. | line, command, prompt, placeholder, modelLabel, chipLabel, attachName, attachMeta | 16:9 9:16 | 4.8 s |
| `remocn/caret-letter` | Cursor que se vuelve letra | Revelado de nombre de marca o producto donde el cursor se convierte en una letra. | word, subline, stemIndex | 16:9 9:16 | 7.5 s |
| `remocn/checkout-flow` | Flujo de pago | Demoing a SaaS payment or upgrade UX end-to-end with cursor navigation and toast confirmation. | title, description, plans, cardLabel, cardPlaceholder, termsLabel, payLabel, toastTitle | 16:9 | 4 s |
| `remocn/cursor-frame` | Marco de selección | Momento estilo herramienta de diseño: el titular se selecciona, mueve y redimensiona. | title | 16:9 9:16 | 7.67 s |
| `remocn/cursor-gravity` | Cursor con gravedad | Una escena vacía revela un llamado a la acción con un gesto físico de tirar. | label, tension | 16:9 9:16 | 6 s |
| `remocn/drop-upload` | Subida al soltar | A feature beat about importing a document, with the full drop, progress and success arc. | title, fileName, fileKind, fileSize, hint | 16:9 9:16 | 5.4 s |
| `remocn/glow-born-card` | Tarjeta que nace de un brillo | A feature beat introducing an import or connect flow, where the headline splits open to make room for the dialog. | before, after, title, label, value, hint, branch, primary | 16:9 9:16 | 4.53 s |
| `remocn/keycap-press` | Tecla que se presiona | A shortcut or command-palette feature, such as a two-key chord that opens everything. | label, material | 16:9 9:16 | 4.5 s |
| `remocn/keystroke` | Teclas presionadas | Demo con flujo de teclado (paleta de comandos, editor) donde se deben ver los atajos. | platform, size, linger, x, y | 16:9 | 6 s |
| `remocn/launch-days` | Cuenta de días al lanzamiento | A launch-week announcement where one day is spotlighted among a week of upcoming features. | week, label, revealUpcoming, active | 16:9 9:16 | 3.5 s |
| `remocn/macro-tab-name` | Pestaña en macro | A feature beat about naming or renaming a document, project or workspace, shot as an extreme close-up of the tab. | name, docMeta | 16:9 9:16 | 3.6 s |
| `remocn/menu-pick` | Elección en menú | A choose-your-path beat where the answer is obviously the last option, such as three ways to ship a launch. | prompt, pick | 16:9 9:16 | 4 s |
| `remocn/multiplayer-cursors` | Cursores multijugador | Lanzamiento de colaboración: varios cursores con nombre trabajan en un tablero compartido. | boardTitle, headline, stickyText, commentText | 16:9 9:16 | 9 s |
| `remocn/onboarding-stepper-flow` | Onboarding por pasos | Demoing a multi-step onboarding experience — account setup, plan choice, preferences — in one scene | steps, name, plans, nextLabel, finishLabel | 16:9 | 5.83 s |
| `remocn/photo-caret` | Cursor con fotos | Declaración de marca escrita en vivo con fotos alrededor del texto. | text, accentWord, firstStep | 16:9 | 4.2 s |
| `remocn/pill-morph` | Píldora que se transforma | A product intro that goes from brand mark to product window to feature list to app icon in one continuous shape. | name | 16:9 9:16 | 8 s |
| `remocn/rim-draw-card` | Tarjeta con borde que se dibuja | A feature beat about saving reusable instructions or a custom skill, shown as a card that builds itself. | line, command, title, subtitle, label, instructions, action, done, preview | 16:9 9:16 | 4.6 s |
| `remocn/rotary-dial` | Dial giratorio | A performance or intensity claim such as render speed going from 1 to 10. | unit, label, from, to | 16:9 9:16 | 4.17 s |
| `remocn/search-reveal` | Búsqueda que revela | A product introduction should begin with a search for its name. | text, fieldWidth, framesPerCharacter, showPanel, showGuides | 16:9 9:16 | 3.6 s |
| `remocn/settings-toggle-flow` | Ajustes con interruptores | Showing a complete settings interaction walkthrough for a product demo — zero assembly required. | title, description, rows, selectItems, saveLabel, toastTitle | 16:9 | 4 s |
| `remocn/signup-flow` | Flujo de registro | Showing a full onboarding or signup flow in a product launch or demo video. | title, description, fullName, email, password, createLabel, googleLabel, signinText, toastTitle | 16:9 | 4 s |
| `remocn/simulated-cursor` | Cursor simulado | Narrar una demo de pantalla con un cursor sintético predecible sobre una captura o grabación. | size | 16:9 | 5 s |
| `remocn/toggle-on` | Interruptor que se enciende | A feature beat about a single setting being enabled, such as auto-captions or dark mode. | label, state | 16:9 9:16 | 3.5 s |
| `remocn/token-tags` | Etiquetas de tokens | Lanzamiento de sistema de diseño: cada color en pantalla viene de un token con nombre. | stagger | 16:9 | 2.93 s |
| `remocn/toolbar-unfurl` | Barra de herramientas que se despliega | A feature beat introducing a set of editor tools, one caption per tool, such as select, text, draw and comment. | finalLine | 16:9 9:16 | 5 s |
| `remocn/ui-callout` | Señalador de interfaz | Explaining three or so parts of a screen, each with a short title and body. | variant, stagger | 16:9 9:16 | 5 s |
| `remocn/url-bar-cta` | Barra de URL con llamado a la acción | A call-to-action beat that ends on a web address and the page it opens. | url, suggestionTitle, headline, body, cta, command, clipName, showCursor | 16:9 9:16 | 4 s |
