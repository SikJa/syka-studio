# Bloques de la isla: IA: agentes, chats, terminales, prompts

27 bloques probados en Syka: material para partir, no escenas para repetir. **Antes de escribir tu escena:** (1) elegí dos o tres de la tabla por "Qué hace"; (2) leé su código con `syka_skills` (`name: "syka-html-motion"`, `file: "blocks/remocn/<id>.remocn.js"`, sin el `remocn/` del id): la función del componente tiene el layout, los tiempos en cuadros (30 por segundo), las curvas y los detalles que a mano no salen; (3) armá tu pieza con `useGsap` tomando de cada uno lo que sirva (cómo portar: syka-html-motion, sección blocks) y anotá en SPEC (PIEZAS) "de <id>: <qué tomaste>". Leer esta tabla sin abrir el código no alcanza: lo que sirve está en el código.

Si uno ya es la escena tal cual, montalo entero: copiá sus `needs` (catalog.json, mismo id) a `bloques/` del proyecto y pasale id, start, end y props. "Toma del proyecto" nombra los textos y datos que recibe por props (lo demás muestra el ejemplo, en inglés). "Mínimo" es lo que dura a velocidad normal; más corto, con `velocidad` en la caja (12 s en 10 s: `velocidad={1.2}`).

| id | Qué es | Qué hace | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/agent-run` | Ejecución de agente | A brand-neutral AI agent run that thinks, calls tools against a real-seconds timer and streams a markdown answer in bursts | nada: textos fijos en inglés | 16:9 9:16 | 11.83 s |
| `remocn/ai-answer-sources` | Respuesta de IA con fuentes | An AI answer streams in with inline citations, then a source panel opens from a cited number | query, brand | 16:9 9:16 | 13.97 s |
| `remocn/ai-image-grid` | Grilla de imágenes con IA | A prompt generates a grid of images, then one is picked and zoomed with its details | prompt, model, layout, pick | 16:9 9:16 | 8 s |
| `remocn/ai-prompt-flow` | Flujo de prompt a respuesta | A full prompt-to-answer scene — the prompt types itself, the button runs to loading, a skeleton reveals, and the answer crossfades in | prompt, buttonLabel, answerLines, toastTitle | 16:9 9:16 | 7.67 s |
| `remocn/caret-dolly` | Travelling sobre el cursor | A prompt box types a request while the camera dollies along the caret and punches in on one phrase. | prompt, focus, chipLabel, modelLabel | 16:9 9:16 | 5 s |
| `remocn/chat-flow` | Conversación de chat | A messaging conversation that types outgoing messages, shows typing indicators, and pops in incoming replies with reactions | messages, contact | 16:9 | 12 s |
| `remocn/chat-gpt` | ChatGPT | Animated ChatGPT composer that types a prompt and morphs the voice button into a send button | greeting, placeholder, prompt | 16:9 9:16 | 5 s |
| `remocn/chat-to-preview-layout` | Chat a vista previa | A two-column split where the chat column shrinks and the preview column expands, for showing an agent building something | startChatRatio, endChatRatio | 16:9 | 4 s |
| `remocn/claude-chat` | Chat de Claude | Animated Claude chat input that types a prompt and morphs the waveform button into a send button | greeting, placeholder, prompt, modelName, modelTier | 16:9 9:16 | 5 s |
| `remocn/claude-code` | Claude Code | Animated Claude Code CLI welcome screen that types a command into the terminal prompt | title, userName, model, cwd, placeholder, prompt | 16:9 9:16 | 5.33 s |
| `remocn/flow-builder` | Constructor de flujos | A workflow canvas drops nodes, connects them, runs a packet through, and publishes with a toast. | title, workspace, toast | 16:9 9:16 | 6.83 s |
| `remocn/ghost-complete` | Autocompletado fantasma | A sentence types in an editor card, grey ghost text suggests the rest, and each suggestion fills in as accepted. | title, typed, keepLastFill, showLogo | 16:9 9:16 | 4.5 s |
| `remocn/imessage-chat-flow` | Conversación estilo iMessage | iMessage-styled conversation with gray incoming and blue outgoing bubbles, typing indicator, Delivered label, and tapback reactions | messages, contact | 16:9 9:16 | 12 s |
| `remocn/intelligence-glow` | Brillo de inteligencia | A question rises in under a breathing edge glow, the light collapses to a rule, and a serif-led answer resolves. | question, answerLead, answer, showLogo | 16:9 9:16 | 6 s |
| `remocn/multi-file-drop` | Varios archivos al prompt | A fan of files flies into a prompt box, deals into slots, finishes uploading, then the cursor presses send. | heading, prompt | 16:9 9:16 | 4.8 s |
| `remocn/neural-pulse` | Pulso neuronal | A neural network fires a prompt through its nodes and resolves into the logo. | input, output | 16:9 9:16 | 7.67 s |
| `remocn/node-trail` | Rastro de nodos | A prompt node trails dotted lines to workflow nodes one by one, then the camera pulls back to the board | placeholder, promptLabel, headline, boardName | 16:9 9:16 | 6.43 s |
| `remocn/opencode` | OpenCode | Animated OpenCode TUI welcome screen that types a query into the input | placeholder, query, agentName, modelName, provider | 16:9 9:16 | 5 s |
| `remocn/prompt-restyle` | Reestilo por prompt | A headline is restyled by prompt instructions, ending in a serif italic gradient 'you own' | headline, highlight | 16:9 9:16 | 5.33 s |
| `remocn/prompt-swell` | Prompt que se expande | A prompt card swells into a builder window that generates a pricing page and ships it | prompt, url | 16:9 9:16 | 5.2 s |
| `remocn/prompt-to-app` | Prompt a app | A prompt types into a chat, files are written, and a site preview builds and deploys | doneMessage, projectName, deployUrl, siteName, siteEyebrow, siteHeadline, siteBody | 16:9 9:16 | 10.47 s |
| `remocn/query-cascade` | Cascada de búsquedas | Search queries rush past in a blur until one lands in the search box and resolves into an answer. | hero, term, answerBefore, answerAfter, showLogo | 16:9 9:16 | 5.67 s |
| `remocn/telegram-chat-flow` | Conversación estilo Telegram | Telegram-styled conversation with tailed bubbles, delivery checks, typing status, and reaction chips | messages, contact | 16:9 9:16 | 12 s |
| `remocn/terminal-cursor-zoom` | Zoom al cursor de terminal | Camera locked to the typing cursor, dollying across a terminal as a command types at high zoom | command, prompt, title, zoom | 16:9 | 3 s |
| `remocn/terminal-simulator` | Simulador de terminal | A console window that types out commands and rolls older lines off the top | prompt, title, charsPerFrame, chunkSize | 16:9 9:16 | 8 s |
| `remocn/v0` | v0 de Vercel | Animated Vercel v0 composer that types a prompt and morphs the mic button into a send button | greeting, placeholder, prompt, modelName, projectName | 16:9 9:16 | 5 s |
| `remocn/voice-agent` | Agente de voz | A voice agent call transcript streams, handles an interruption and books a table | agentName, agentRole, callerName, callerLine, summaryTitle, summaryStatus, startSeconds | 16:9 9:16 | 11.33 s |
