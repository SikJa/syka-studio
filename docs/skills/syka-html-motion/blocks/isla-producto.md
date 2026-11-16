# Bloques de la isla: Producto

56 bloques probados en Syka. Elegí por "Usar cuando"; la ficha completa (props, evitarCuando, needs) está en catalog.json con el mismo id. Copiá los `needs` a `bloques/` del proyecto y montalo con id, start, end y props (syka-html-motion, sección blocks).

La columna "Toma del proyecto" nombra los textos y datos que le pasás por props; lo que no le pases muestra el ejemplo, en inglés. "Mínimo" es lo que dura a velocidad normal: si la escena es más corta, pasale `velocidad` a la caja (12 s en 10 s: `velocidad={1.2}`); si es más larga, queda quieto en su último cuadro.

| id | Qué es | Usar cuando | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/analytics-funnel` | Embudo de analítica | An analytics or growth product launch that needs to show a conversion funnel with real-looking drop-off per step. | title, variantLabel, dateRange, tooltipStep | 16:9 9:16 | 5.5 s |
| `remocn/app-store-listing` | Ficha de App Store | A mobile app launch video that needs the now-on-the-store beat with rating, rank and screenshots. | appName, subtitle, developer, ratingCount, ageRating, category, rating, chartRank | 16:9 9:16 | 6.67 s |
| `remocn/audit-boxes` | Cajas de auditoría | A design linting, QA or accessibility tool should show the problems it finds on a real screen. | counterLabel, stagger | 16:9 | 2.77 s |
| `remocn/bento-build` | Grilla bento que se arma | A features overview where many capabilities need to read as one organized product. | eyebrow, heading, columns | 16:9 9:16 | 5.67 s |
| `remocn/bracket-win` | Llave de torneo hasta el ganador | A launch hook framed as a competition, where the product wins every round and ends on a champion plate. | title, caption | 16:9 9:16 | 4.17 s |
| `remocn/browser-extension` | Extensión de navegador | A browser-extension, web-clipper or AI-summarizer launch where the value is acting on the page you are already on. | url, siteName, kicker, title, dek, author, date, extensionName | 16:9 9:16 | 6.67 s |
| `remocn/button-to-card` | Botón que se abre en tarjeta | A storefront-builder launch beat showing how an Add item button becomes a finished product listing. | buttonLabel, name, price, storeName | 16:9 9:16 | 5.4 s |
| `remocn/calendar-booking` | Reserva en calendario | A scheduling or booking product beat: pick a day, pick a time, get confirmed. | day | 16:9 9:16 | 5.5 s |
| `remocn/card-create` | Alta de tarjeta | A fintech launch beat showing how fast a user can issue and personalise a virtual or physical card. | holder, last4 | 16:9 9:16 | 12.33 s |
| `remocn/cart-add` | Agregar al carrito | An e-commerce or storefront-builder launch beat showing a product page turning into a sale. | brand, product, category, description, reviews, currency, rating | 16:9 9:16 | 6.67 s |
| `remocn/channel-reactions` | Reacciones en un canal | A social-proof beat where a launch announcement in a team chat collects emoji reactions and replies. | message, workspace, channel, headline, replyCount | 16:9 9:16 | 7.33 s |
| `remocn/chaos-to-order` | Del caos al orden | A problem-then-solution opener: too many tools and tabs, then one organized workspace. | nada: textos fijos en inglés | 16:9 9:16 | 4 s |
| `remocn/coupon-apply` | Aplicar cupón | A billing or subscription launch beat where a discount code visibly lowers the order total. | merchant, invalidCode, code, currency, payLabel, email, cardholder, percentOff | 16:9 9:16 | 6 s |
| `remocn/deploy-pipeline` | Pipeline de despliegue | A developer-platform launch beat showing a deploy going from build to Ready. | project, deploymentId, commitMessage, commitSha, branch, domain, buildSeconds | 16:9 9:16 | 6 s |
| `remocn/design-audit` | Auditoría de diseño | A design tool, UI kit or design system launch needs a hero sequence that tells the whole review story. | brand | 16:9 | 11.33 s |
| `remocn/device-grows-around` | Dispositivo que crece alrededor | A creator or media analytics launch that zooms out from one metric card to reveal the full app screen around it. | name, badge, subtitle, delta, metric, total, gain | 16:9 9:16 | 6.2 s |
| `remocn/feature-flag-rollout` | Despliegue gradual de función | A release-engineering beat showing a gradual rollout: toggle on, drag the percentage up, watch guardrails hold. | flagName, flagKey, environment, actor, totalUsers | 16:9 9:16 | 6.2 s |
| `remocn/file-dropzone` | Zona para soltar archivos | A document, knowledge-base or asset-management launch where upload is the first action. | title, destination | 16:9 9:16 | 6.5 s |
| `remocn/graph-relayout` | Grafo que se reacomoda | A beat explaining how one prompt fans out into many outputs, with the pipeline reshaping at each step. | kicker, cursorName | 16:9 9:16 | 5.27 s |
| `remocn/grid-to-app` | De la grilla a la app | A commerce-platform launch beat that zooms from a few product tiles into the full admin dashboard. | storeName, pageTitle | 16:9 9:16 | 4.4 s |
| `remocn/heat-drain-reveal` | Revelado por mapa de calor | A planning or scheduling product beat that ends on launch day being marked. | headline, monthLabel, firstDay, daysInPrevMonth, daysInMonth | 16:9 9:16 | 4.2 s |
| `remocn/home-widget` | Widget de pantalla de inicio | A launch for an app with a home-screen widget where setup should look effortless. | appName, widgetName, widgetDescription, size | 16:9 9:16 | 9.67 s |
| `remocn/invite-team` | Invitar al equipo | An onboarding or collaboration beat where a teammate invite is typed and sent in a few seconds. | role, workspace | 16:9 9:16 | 7.17 s |
| `remocn/invoice-paid` | Factura pagada | A finance or billing launch beat showing an invoice moving from sent to viewed to paid. | sender, customer, customerEmail, customerAddress, number, issued, due, payoutAccount | 16:9 9:16 | 6 s |
| `remocn/layout-guides` | Guías de diseño | A layout, grid or responsive feature should show the structure under a screen. | nada: textos fijos en inglés | 16:9 | 2.7 s |
| `remocn/leaderboard-climb` | Subida en el ranking | A launch recap showing the product climbing a daily ranking after a launch day push. | title, subtitle, toRank | 16:9 9:16 | 4 s |
| `remocn/live-activity` | Actividad en vivo | A launch for an app with a live status (render, delivery, deploy) that lives on the lock screen. | date | 16:9 9:16 | 9.5 s |
| `remocn/live-dashboard` | Tablero en vivo | A payments or SaaS launch that needs a believable revenue dashboard with a growing chart and KPI cards. | title, workspace, currency, change, visitors | 16:9 9:16 | 6.33 s |
| `remocn/macro-click` | Clic en macro | A publishing or site-builder launch where one click is the pitch. | title, docTitle, publishLabel, busyLabel, liveLabel, url, toast, heroLine | 16:9 9:16 | 5 s |
| `remocn/mobile-paywall` | Paywall de app móvil | A subscription app launch beat showing the paywall, plan pick and trial start. | appName, title, cta, account | 16:9 9:16 | 8.33 s |
| `remocn/money-send` | Envío de dinero | A fintech or payments launch beat showing how fast sending money is. | recipient, currency, note, amount | 16:9 9:16 | 8.67 s |
| `remocn/notification-avalanche` | Avalancha de notificaciones | An inbox, alerts or notification-management product where the problem is overload. | clearLabel, clearSubLabel, counterLabel, surface, total | 16:9 9:16 | 4.17 s |
| `remocn/now-playing` | Sonando ahora | A music, podcast or audio-app launch where the player UI plus lyrics carry the story. | title, artist, playlist, tint, variant, duration | 16:9 9:16 | 10 s |
| `remocn/phone-scroll` | Scroll en teléfono | A mobile product beat showing a long feed or page being scrolled, with a one-line promise beside the phone. | label, labelAccent, eyebrow | 16:9 9:16 | 4 s |
| `remocn/phone-trio` | Trío de teléfonos | A portfolio, creator or personal-brand launch that needs profile, feed and notification in one frame. | name, handle, role, headline, accentWord, liveLabel | 16:9 9:16 | 4.4 s |
| `remocn/pr-merge` | Merge de un pull request | A developer-tool launch beat about code review: checks go green, one click merges, the status flips to Merged. | repo, title, author, reviewer, branch, base, mergeSha, number | 16:9 9:16 | 7 s |
| `remocn/pricing-reveal` | Revelado de precios | A pricing-page announcement where a launch discount replaces the old price. | currency, discountLabel, badgeLabel, eyebrow, heading | 16:9 9:16 | 3.5 s |
| `remocn/redline-measure` | Medidas de diseño (redline) | A design tool, design system or UI kit launch should show that the spacing is measured, not eyeballed. | dim, stagger | 16:9 | 3 s |
| `remocn/ride-tracking` | Seguimiento de viaje | A mobility, delivery or logistics launch where the beat is watch-it-come-to-you. | pickup, eta | 16:9 9:16 | 9 s |
| `remocn/roadmap-timeline` | Hoja de ruta en línea de tiempo | A planning or project-management launch where rescheduling must feel effortless. | today, dragProject, title, workspace, dragDays, startMonth, monthCount, year | 16:9 9:16 | 6.33 s |
| `remocn/scan-fix` | Escaneo y corrección | A release should show the old build turning into the new one in a single sweep. | brand | 16:9 | 4.23 s |
| `remocn/send-fountain` | Fuente de envíos | A launch beat where one prompt turns into a finished dashboard filled with a video, a metric and asset tiles. | prompt, appTitle, heroTitle, statLabel, statDelta, stat | 16:9 9:16 | 4.8 s |
| `remocn/sheet-formula` | Fórmula de planilla | A spreadsheet, analytics or no-code data product where type-once, fill-down, chart-it is the pitch. | formula, formulaHeader, title, chartTitle, valueFormat | 16:9 9:16 | 9.67 s |
| `remocn/social-scheduler` | Programador de redes | A social-media management or content-scheduling launch where schedule-in-a-click is the pitch. | brand, handle, weekLabel, pick | 16:9 9:16 | 7.6 s |
| `remocn/status-page` | Página de estado | A reliability or infrastructure launch beat that needs to show transparent uptime history. | brand, url, year | 16:9 9:16 | 8 s |
| `remocn/stock-scrub` | Recorrido por gráfico de acciones | A trading or investing app launch beat showing live price data and a quick buy. | ticker, name | 16:9 9:16 | 9 s |
| `remocn/streak-reward` | Premio por racha | A learning, fitness or habit app launch where retention is the pitch. | title, subtitle, cta, streak | 16:9 9:16 | 6 s |
| `remocn/swipe-deck` | Mazo para deslizar | A discovery or matching app launch where swiping is the core mechanic. | matchWith, initials | 16:9 9:16 | 6 s |
| `remocn/table-filter` | Filtro de tabla | A CRM, database or ops-tool launch where filter, select, act is the loop to show. | title, filterAttribute, filterValue, bulkAction, workspace, selectCount | 16:9 9:16 | 7.33 s |
| `remocn/tilt-settle-list` | Lista que se inclina y asienta | A beat that shows a player card with a ranked list of the user's most used items beside it. | title, heroTitle, heroMeta | 16:9 | 4.2 s |
| `remocn/timeline-editor` | Editor con línea de tiempo | A video-editing or motion tool launch where the editor UI itself is the demo. | projectName, title, audioName | 16:9 | 12 s |
| `remocn/video-call` | Videollamada | A team-collaboration launch beat where people join a call and one presenter shares a dashboard. | meetingCode, time, present, presenter | 16:9 9:16 | 10 s |
| `remocn/video-watch-page` | Página de video | A video platform or creator-tool launch where social proof (views, likes, subscribers) is the payoff. | title | 16:9 9:16 | 7 s |
| `remocn/whats-new-modal` | Modal de novedades | A product-update or release video where in-app announcements are the format. | brand, userName | 16:9 9:16 | 8.33 s |
| `remocn/wireframe-to-final` | Del wireframe al diseño final | A design or no-code launch that sells idea-to-product as one transformation. | nada: textos fijos en inglés | 16:9 9:16 | 7.5 s |
| `remocn/world-signups` | Altas en el mapa del mundo | A growth beat showing signups arriving from cities around the world in real time. | title, counterLabel, delta, startCount | 16:9 9:16 | 6 s |
