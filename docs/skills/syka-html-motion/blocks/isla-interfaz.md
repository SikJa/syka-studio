# Bloques de la isla: Interfaz

32 bloques probados en Syka: material para partir, no escenas para repetir. **Antes de escribir tu escena:** (1) elegí dos o tres de la tabla por "Qué hace"; (2) leé su código con `syka_skills` (`name: "syka-html-motion"`, `file: "blocks/remocn/<id>.remocn.js"`, sin el `remocn/` del id): la función del componente tiene el layout, los tiempos en cuadros (30 por segundo), las curvas y los detalles que a mano no salen; (3) armá tu pieza con `useGsap` tomando de cada uno lo que sirva (cómo portar: syka-html-motion, sección blocks) y anotá en SPEC (PIEZAS) "de <id>: <qué tomaste>". Leer esta tabla sin abrir el código no alcanza: lo que sirve está en el código.

Si uno ya es la escena tal cual, montalo entero: copiá sus `needs` (catalog.json, mismo id) a `bloques/` del proyecto y pasale id, start, end y props. "Toma del proyecto" nombra los textos y datos que recibe por props (lo demás muestra el ejemplo, en inglés). "Mínimo" es lo que dura a velocidad normal; más corto, con `velocidad` en la caja (12 s en 10 s: `velocidad={1.2}`).

| id | Qué es | Qué hace | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/achievement-pop` | Achievement Pop | Achievement toasts unlock one after another in a stack, the last a rare card, then a total and wordmark land. | nada: textos fijos en inglés | 16:9 9:16 | 5 s |
| `remocn/animated-bar-chart` | Gráfico de barras animado | Bars spring up from the baseline with a staggered cascade | gap, staggerFrames | 16:9 9:16 | 3 s |
| `remocn/animated-line-chart` | Gráfico de líneas animado | A line chart whose path draws on from left to right | strokeWidth, showDot | 16:9 9:16 | 3 s |
| `remocn/border-beam` | Haz que recorre el borde | A beam of light laps the border of a dark card, which then reveals a logo, title, description and command. | title, description, command, showLogo | 16:9 9:16 | 6 s |
| `remocn/card-fan` | Abanico de tarjetas | A stack of colored format cards fans out, one card lifts forward, and a caption writes in below. | title, caption, pick | 16:9 9:16 | 4.4 s |
| `remocn/card-push-line` | Fila de tarjetas que se empujan | A headline lands, then the camera pushes in on a prompt card that types a slash command and prompt. | line, command, prompt, placeholder, modelLabel, chipLabel, attachName, attachMeta | 16:9 9:16 | 4.8 s |
| `remocn/caret-letter` | Cursor que se vuelve letra | A blinking caret types a word, then slides in and morphs into the missing letter | word, subline, stemIndex | 16:9 9:16 | 7.5 s |
| `remocn/checkout-flow` | Flujo de pago | A cursor-driven checkout card with a pricing toggle, card input, terms checkbox, and payment confirmation | title, description, plans, cardLabel, cardPlaceholder, termsLabel, payLabel, toastTitle | 16:9 | 4 s |
| `remocn/cursor-frame` | Marco de selección | A selection frame with handles and a size badge is dragged and resized around a headline, rewrapping it. | title | 16:9 9:16 | 7.67 s |
| `remocn/cursor-gravity` | Cursor con gravedad | A rounded triangular cursor tugs a button out of the screen edge with pulsed elastic resistance | label, tension | 16:9 9:16 | 6 s |
| `remocn/drop-upload` | Subida al soltar | A file card drops into a zone, becomes an upload row, fills a progress bar and ends on a check. | title, fileName, fileKind, fileSize, hint | 16:9 9:16 | 5.4 s |
| `remocn/glow-born-card` | Tarjeta que nace de un brillo | A glow condenses into an import dialog next to a split headline, then a field types and a button confirms. | before, after, title, label, value, hint, branch, primary | 16:9 9:16 | 4.53 s |
| `remocn/keycap-press` | Tecla que se presiona | Keycaps rise in 3D and press as a shortcut chord, then a line of text writes in below. | label, material | 16:9 9:16 | 4.5 s |
| `remocn/keystroke` | Teclas presionadas | Physical keycaps that press, hold and spring back in real order, a shortcut overlay for keyboard-first product demos | platform, size, linger, x, y | 16:9 | 6 s |
| `remocn/launch-days` | Cuenta de días al lanzamiento | A strip of day panels rises, then one widens into a big numbered card with its title and description. | week, label, revealUpcoming, active | 16:9 9:16 | 3.5 s |
| `remocn/macro-tab-name` | Pestaña en macro | A macro close-up of a document tab where a cursor clicks in and the tab name types out. | name, docMeta | 16:9 9:16 | 3.6 s |
| `remocn/menu-pick` | Elección en menú | A game-style menu lists options, a red selection bar hops between rows, blinks, and settles on the chosen one. | prompt, pick | 16:9 9:16 | 4 s |
| `remocn/multiplayer-cursors` | Cursores multijugador | Collaborator cursors drop stickies, select cards and comment on a shared board | boardTitle, headline, stickyText, commentText | 16:9 9:16 | 9 s |
| `remocn/onboarding-stepper-flow` | Onboarding por pasos | A multi-step onboarding scene where a stepper advances through form panels and finishes on a success state | steps, name, plans, nextLabel, finishLabel | 16:9 | 5.83 s |
| `remocn/photo-caret` | Cursor con fotos | A multi-line headline types word by word with a hopping caret while product photos float around it. | text, accentWord, firstStep | 16:9 | 4.2 s |
| `remocn/pill-morph` | Píldora que se transforma | A small logo pill grows into a product card, splits into three feature pills, then merges into an app tile. | name | 16:9 9:16 | 8 s |
| `remocn/rim-draw-card` | Tarjeta con borde que se dibuja | A line of light draws a card's rim, which then fills with a command chip, typed field and save press. | line, command, title, subtitle, label, instructions, action, done, preview | 16:9 9:16 | 4.6 s |
| `remocn/rotary-dial` | Dial giratorio | A knurled dial is grabbed and turned, the value counts up with it, and it clicks into its final detent. | unit, label, from, to | 16:9 9:16 | 4.17 s |
| `remocn/search-reveal` | Búsqueda que revela | Construction circles expand into a search field, type your product name, and reveal an abstract graphic panel | text, fieldWidth, framesPerCharacter, showPanel, showGuides | 16:9 9:16 | 3.6 s |
| `remocn/settings-toggle-flow` | Ajustes con interruptores | Two-column settings card with a blur-in entrance and a cursor-driven switch, select, slider, and save | title, description, rows, selectItems, saveLabel, toastTitle | 16:9 | 4 s |
| `remocn/signup-flow` | Flujo de registro | A cursor-driven signup card — labeled fields fill top-to-bottom, then submit with success feedback | title, description, fullName, email, password, createLabel, googleLabel, signinText, toastTitle | 16:9 | 4 s |
| `remocn/simulated-cursor` | Cursor simulado | A synthetic mouse cursor that travels between waypoints and fires a click ripple, for narrating a UI on screen | size | 16:9 | 5 s |
| `remocn/toggle-on` | Interruptor que se enciende | A large switch flips on, the stage lights up, and a feature label and its state write in. | label, state | 16:9 9:16 | 3.5 s |
| `remocn/token-tags` | Etiquetas de tokens | The UI washes out around one area and leader lines run from its elements to dark chips naming their design tokens | stagger | 16:9 | 2.93 s |
| `remocn/toolbar-unfurl` | Barra de herramientas que se despliega | A round tap button unfurls into a four-tool strip while captions name each tool, ending on a final line. | finalLine | 16:9 9:16 | 5 s |
| `remocn/ui-callout` | Señalador de interfaz | Callout cards appear one by one beside a product screenshot, each with a pulsing marker on its target. | variant, stagger | 16:9 9:16 | 5 s |
| `remocn/url-bar-cta` | Barra de URL con llamado a la acción | A URL bar types an address and docks into a browser window, then a landing page loads in. | url, suggestionTitle, headline, body, cta, command, clipName, showCursor | 16:9 9:16 | 4 s |
