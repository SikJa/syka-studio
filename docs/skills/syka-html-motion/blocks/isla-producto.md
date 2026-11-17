# Bloques de la isla: Producto

56 bloques probados en Syka: material para partir, no escenas para repetir. **Antes de escribir tu escena:** (1) elegí dos o tres de la tabla por "Qué hace"; (2) leé su código con `syka_skills` (`name: "syka-html-motion"`, `file: "blocks/remocn/<id>.remocn.js"`, sin el `remocn/` del id): la función del componente tiene el layout, los tiempos en cuadros (30 por segundo), las curvas y los detalles que a mano no salen; (3) armá tu pieza con `useGsap` tomando de cada uno lo que sirva (cómo portar: syka-html-motion, sección blocks) y anotá en SPEC (PIEZAS) "de <id>: <qué tomaste>". Leer esta tabla sin abrir el código no alcanza: lo que sirve está en el código.

Si uno ya es la escena tal cual, montalo entero: copiá sus `needs` (catalog.json, mismo id) a `bloques/` del proyecto y pasale id, start, end y props. "Toma del proyecto" nombra los textos y datos que recibe por props (lo demás muestra el ejemplo, en inglés). "Mínimo" es lo que dura a velocidad normal; más corto, con `velocidad` en la caja (12 s en 10 s: `velocidad={1.2}`).

| id | Qué es | Qué hace | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/analytics-funnel` | Embudo de analítica | An activation funnel chart steps down while a tooltip shows breakdowns | title, variantLabel, dateRange, tooltipStep | 16:9 9:16 | 5.5 s |
| `remocn/app-store-listing` | Ficha de App Store | A phone storefront listing taps Get, downloads while screenshots swipe past, then the button becomes Open. | appName, subtitle, developer, ratingCount, ageRating, category, rating, chartRank | 16:9 9:16 | 6.67 s |
| `remocn/audit-boxes` | Cajas de auditoría | Off-spec elements of a UI get traced with red boxes and labelled with the fix each one needs | counterLabel, stagger | 16:9 | 2.77 s |
| `remocn/bento-build` | Grilla bento que se arma | A bento grid of feature tiles builds in, then spotlights chosen tiles one at a time. | eyebrow, heading, columns | 16:9 9:16 | 5.67 s |
| `remocn/bracket-win` | Llave de torneo hasta el ganador | A tournament bracket resolves match by match until Remocn is crowned CHAMPION | title, caption | 16:9 9:16 | 4.17 s |
| `remocn/browser-extension` | Extensión de navegador | A browser extension highlights key lines in an article and saves a generated summary to a reading list. | url, siteName, kicker, title, dek, author, date, extensionName | 16:9 9:16 | 6.67 s |
| `remocn/button-to-card` | Botón que se abre en tarjeta | A button expands into a store card row with product images, prices and status | buttonLabel, name, price, storeName | 16:9 9:16 | 5.4 s |
| `remocn/calendar-booking` | Reserva en calendario | A cursor picks a day and a time slot, confirms, and a meeting-scheduled card appears. | day | 16:9 9:16 | 5.5 s |
| `remocn/card-create` | Alta de tarjeta | A phone app prints a new debit card, cycles finishes, engraves a name and adds it to the wallet | holder, last4 | 16:9 9:16 | 12.33 s |
| `remocn/cart-add` | Agregar al carrito | A shop page picks a color and size, then a cart drawer slides in with Checkout | brand, product, category, description, reviews, currency, rating | 16:9 9:16 | 6.67 s |
| `remocn/channel-reactions` | Reacciones en un canal | A team chat channel where a launch message collects emoji reactions and replies | message, workspace, channel, headline, replyCount | 16:9 9:16 | 7.33 s |
| `remocn/chaos-to-order` | Del caos al orden | Scattered windows, notes and toasts drop in, then snap into an organized issue tracker. | nada: textos fijos en inglés | 16:9 9:16 | 4 s |
| `remocn/coupon-apply` | Aplicar cupón | A checkout order summary rejects one coupon, accepts another and the total drops | merchant, invalidCode, code, currency, payLabel, email, cardholder, percentOff | 16:9 9:16 | 6 s |
| `remocn/deploy-pipeline` | Pipeline de despliegue | A deployment page runs a build, streams logs and flips to Ready | project, deploymentId, commitMessage, commitSha, branch, domain, buildSeconds | 16:9 9:16 | 6 s |
| `remocn/design-audit` | Auditoría de diseño | A full design review in one scene, from red redlines and issue boxes through a scan that ships the fix to a close-up with specs and tokens | brand | 16:9 | 11.33 s |
| `remocn/device-grows-around` | Dispositivo que crece alrededor | A live plays counter card grows a device frame around it, with range tabs and delta stats | name, badge, subtitle, delta, metric, total, gain | 16:9 9:16 | 6.2 s |
| `remocn/feature-flag-rollout` | Despliegue gradual de función | A feature flag switches on and ramps 5%, 25%, then 100% while guardrail charts and an audit log update. | flagName, flagKey, environment, actor, totalUsers | 16:9 9:16 | 6.2 s |
| `remocn/file-dropzone` | Zona para soltar archivos | Files drop into an upload dialog, progress bars fill, and an upload toast confirms the destination. | title, destination | 16:9 9:16 | 6.5 s |
| `remocn/graph-relayout` | Grafo que se reacomoda | A node graph rearranges itself through several layouts as nodes slide, appear and reconnect | kicker, cursorName | 16:9 9:16 | 5.27 s |
| `remocn/grid-to-app` | De la grilla a la app | A product grid expands into a store admin app with sidebar and product catalogue | storeName, pageTitle | 16:9 9:16 | 4.4 s |
| `remocn/heat-drain-reveal` | Revelado por mapa de calor | A glowing month calendar drains its heat into a dithered glow, then a chip highlights the launch day. | headline, monthLabel, firstDay, daysInPrevMonth, daysInMonth | 16:9 9:16 | 4.2 s |
| `remocn/home-widget` | Widget de pantalla de inicio | A phone home screen jiggles, a widget is picked from the gallery and dropped in, and its numbers count up. | appName, widgetName, widgetDescription, size | 16:9 9:16 | 9.67 s |
| `remocn/invite-team` | Invitar al equipo | An invite field types emails, sends invites and a toast confirms in a project list | role, workspace | 16:9 9:16 | 7.17 s |
| `remocn/invoice-paid` | Factura pagada | An invoice gets stamped PAID while a payout notification arrives | sender, customer, customerEmail, customerAddress, number, issued, due, payoutAccount | 16:9 9:16 | 6 s |
| `remocn/layout-guides` | Guías de diseño | Dashed column guides drop over a grid, one column fills with a label and a now line slides across | nada: textos fijos en inglés | 16:9 | 2.7 s |
| `remocn/leaderboard-climb` | Subida en el ranking | A launch leaderboard where the highlighted row climbs the table to a top rank | title, subtitle, toRank | 16:9 9:16 | 4 s |
| `remocn/live-activity` | Actividad en vivo | A phone island blooms into a live activity with a progress bar and countdown, then finishes with a check. | date | 16:9 9:16 | 9.5 s |
| `remocn/live-dashboard` | Tablero en vivo | A payments dashboard animates its stats, chart and recent activity feed | title, workspace, currency, change, visitors | 16:9 9:16 | 6.33 s |
| `remocn/macro-click` | Clic en macro | A macro close-up of a site builder: a click publishes, the status flips to Live, and the view pulls back. | title, docTitle, publishLabel, busyLabel, liveLabel, url, toast, heroLine | 16:9 9:16 | 5 s |
| `remocn/mobile-paywall` | Paywall de app móvil | A phone paywall selects a plan and shows a Welcome to Pro confirmation | appName, title, cta, account | 16:9 9:16 | 8.33 s |
| `remocn/money-send` | Envío de dinero | A phone payment screen confirms Sent to Maya with a receipt | recipient, currency, note, amount | 16:9 9:16 | 8.67 s |
| `remocn/notification-avalanche` | Avalancha de notificaciones | Notifications arrive faster and faster on a phone, group into a stack, then clear to a calm caught-up message. | clearLabel, clearSubLabel, counterLabel, surface, total | 16:9 9:16 | 4.17 s |
| `remocn/now-playing` | Sonando ahora | A music player taps play, likes the track, then scrolls synced lyrics that light up one line at a time. | title, artist, playlist, tint, variant, duration | 16:9 9:16 | 10 s |
| `remocn/phone-scroll` | Scroll en teléfono | A phone rises and flicks a tall app screen to each scroll stop while a headline slides in beside it. | label, labelAccent, eyebrow | 16:9 9:16 | 4 s |
| `remocn/phone-trio` | Trío de teléfonos | Three phones rise side by side: a profile, a scrolling photo feed and a banner announcing the portfolio is live. | name, handle, role, headline, accentWord, liveLabel | 16:9 9:16 | 4.4 s |
| `remocn/pr-merge` | Merge de un pull request | A pull request's checks pass one by one, a cursor merges it, and the branch is offered for deletion. | repo, title, author, reviewer, branch, base, mergeSha, number | 16:9 9:16 | 7 s |
| `remocn/pricing-reveal` | Revelado de precios | A pricing table highlights the Pro plan and strikes the old price for the new one | currency, discountLabel, badgeLabel, eyebrow, heading | 16:9 9:16 | 3.5 s |
| `remocn/redline-measure` | Medidas de diseño (redline) | Spacing and size redlines draw over a UI one by one, each value popping on once its line lands | dim, stagger | 16:9 | 3 s |
| `remocn/ride-tracking` | Seguimiento de viaje | A phone map draws a route, the car drives it while the ETA falls, and an arrival check lands. | pickup, eta | 16:9 9:16 | 9 s |
| `remocn/roadmap-timeline` | Hoja de ruta en línea de tiempo | A project roadmap draws its bars, a cursor drags one later while dependents shift, then a toast confirms. | today, dragProject, title, workspace, dragDays, startMonth, monthCount, year | 16:9 9:16 | 6.33 s |
| `remocn/scan-fix` | Escaneo y corrección | A scan band sweeps down a screen and leaves the fixed build behind it, red redlines turning blue and the version chip flipping | brand | 16:9 | 4.23 s |
| `remocn/send-fountain` | Fuente de envíos | A launch board dashboard fills with a video, signup bars, a metric and asset tiles | prompt, appTitle, heroTitle, statLabel, statDelta, stat | 16:9 9:16 | 4.8 s |
| `remocn/sheet-formula` | Fórmula de planilla | A spreadsheet types a formula, fills it down a column, then drops a bar chart onto the sheet. | formula, formulaHeader, title, chartTitle, valueFormat | 16:9 9:16 | 9.67 s |
| `remocn/social-scheduler` | Programador de redes | A post composer types a draft, attaches media, picks a time slot, and a toast confirms the schedule. | brand, handle, weekLabel, pick | 16:9 9:16 | 7.6 s |
| `remocn/status-page` | Página de estado | A status page builds 90-day uptime strips, resolves its banner, then a cursor hovers two incident bars. | brand, url, year | 16:9 9:16 | 8 s |
| `remocn/stock-scrub` | Recorrido por gráfico de acciones | A phone stock page scrubs its price chart then opens a buy sheet | ticker, name | 16:9 9:16 | 9 s |
| `remocn/streak-reward` | Premio por racha | A phone shows a streak counting up with week dots, then a lesson-complete reward with medal and stat badges. | title, subtitle, cta, streak | 16:9 9:16 | 6 s |
| `remocn/swipe-deck` | Mazo para deslizar | A card deck is swiped right, left and up, then an It's a match modal lands with an install button. | matchWith, initials | 16:9 9:16 | 6 s |
| `remocn/table-filter` | Filtro de tabla | A CRM table filters by a stage, sorts, selects rows, and a bulk-action bar slides up. | title, filterAttribute, filterValue, bulkAction, workspace, selectCount | 16:9 9:16 | 7.33 s |
| `remocn/tilt-settle-list` | Lista que se inclina y asienta | A tilted player card settles beside a ranked list of top scenes | title, heroTitle, heroMeta | 16:9 | 4.2 s |
| `remocn/timeline-editor` | Editor con línea de tiempo | A video editor drops clips onto a timeline, scrubs the preview, then exports with a progress panel. | projectName, title, audioName | 16:9 | 12 s |
| `remocn/video-call` | Videollamada | A video call fills with participants, then one shares a screen while emoji reactions float up | meetingCode, time, present, presenter | 16:9 9:16 | 10 s |
| `remocn/video-watch-page` | Página de video | A video watch page where the cursor subscribes and likes while view, like and subscriber counts climb. | title | 16:9 9:16 | 7 s |
| `remocn/whats-new-modal` | Modal de novedades | A product dashboard dims behind a modal that pages through feature slides and ends on a CTA click. | brand, userName | 16:9 9:16 | 8.33 s |
| `remocn/wireframe-to-final` | Del wireframe al diseño final | A gray blueprint wireframe of a dashboard is drawn with measurement lines, then a sweep fills in the finished UI. | nada: textos fijos en inglés | 16:9 9:16 | 7.5 s |
| `remocn/world-signups` | Altas en el mapa del mundo | A dotted world map pings signup locations next to a rolling signup counter and live feed | title, counterLabel, delta, startCount | 16:9 9:16 | 6 s |
