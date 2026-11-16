# Bloques de la isla: IA: agentes, chats, terminales, prompts

27 bloques probados en Syka. Elegí por "Usar cuando"; la ficha completa (props, evitarCuando, needs) está en catalog.json con el mismo id. Copiá los `needs` a `bloques/` del proyecto y montalo con id, start, end y props (syka-html-motion, sección blocks).

La columna "Toma del proyecto" nombra los textos y datos que le pasás por props; lo que no le pases muestra el ejemplo, en inglés. "Mínimo" es lo que dura a velocidad normal: si la escena es más corta, pasale `velocidad` a la caja (12 s en 10 s: `velocidad={1.2}`); si es más larga, queda quieto en su último cuadro.

| id | Qué es | Usar cuando | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/agent-run` | Ejecución de agente | Mostrar el paso posterior al prompt: el agente planifica, llama herramientas y entrega una respuesta concreta. | nada: textos fijos en inglés | 16:9 9:16 | 11.83 s |
| `remocn/ai-answer-sources` | Respuesta de IA con fuentes | Mostrar un asistente de búsqueda o investigación que responde con citas. | query, brand | 16:9 9:16 | 13.97 s |
| `remocn/ai-image-grid` | Grilla de imágenes con IA | Herramienta de generación de imágenes: se escribe un prompt, se resuelven variaciones y se elige una. | prompt, model, layout, pick | 16:9 9:16 | 8 s |
| `remocn/ai-prompt-flow` | Flujo de prompt a respuesta | Mostrar la experiencia completa de un producto de IA en una sola escena: prompt, carga, revelado y confirmación. | prompt, buttonLabel, answerLines, toastTitle | 16:9 9:16 | 7.67 s |
| `remocn/caret-dolly` | Travelling sobre el cursor | Lanzamiento de IA donde el prompt tipeado es el protagonista, con una frase destacada en primerísimo plano. | prompt, focus, chipLabel, modelLabel | 16:9 9:16 | 5 s |
| `remocn/chat-flow` | Conversación de chat | Conversación de mensajería con los colores de la marca propia, no de una plataforma real. | messages, contact | 16:9 | 12 s |
| `remocn/chat-gpt` | ChatGPT | Anunciar una integración con ChatGPT o una función basada en GPT donde la marca deba reconocerse. | greeting, placeholder, prompt | 16:9 9:16 | 5 s |
| `remocn/chat-to-preview-layout` | Chat a vista previa | Mostrar a un agente de IA trabajando: la conversación cede el cuadro a lo que produjo. | startChatRatio, endChatRatio | 16:9 | 4 s |
| `remocn/claude-chat` | Chat de Claude | Anunciar una integración con Claude o una función con Anthropic donde la marca deba verse. | greeting, placeholder, prompt, modelName, modelTier | 16:9 9:16 | 5 s |
| `remocn/claude-code` | Claude Code | Mostrar un flujo de Claude Code o de una CLI con agente como superficie de marca en una demo de herramientas de desarrollo. | title, userName, model, cwd, placeholder, prompt | 16:9 9:16 | 5.33 s |
| `remocn/flow-builder` | Constructor de flujos | Lanzamiento de una herramienta de automatización donde el grafo debe leerse como construible en segundos. | title, workspace, toast | 16:9 9:16 | 6.83 s |
| `remocn/ghost-complete` | Autocompletado fantasma | Función de autocompletado o asistente de escritura donde la sugerencia aparece en gris antes de aceptarse. | title, typed, keepLastFill, showLogo | 16:9 9:16 | 4.5 s |
| `remocn/imessage-chat-flow` | Conversación estilo iMessage | La escena debe leerse como iMessage: burbujas grises y azules con cola y reacciones tapback. | messages, contact | 16:9 9:16 | 12 s |
| `remocn/intelligence-glow` | Brillo de inteligencia | Mostrar un prompt y su respuesta de una línea como resultado generado. | question, answerLead, answer, showLogo | 16:9 9:16 | 6 s |
| `remocn/multi-file-drop` | Varios archivos al prompt | Producto de IA que recibe un prompt con adjuntos, mostrado como varios archivos soltados a la vez. | heading, prompt | 16:9 9:16 | 4.8 s |
| `remocn/neural-pulse` | Pulso neuronal | Lanzamiento de producto de IA: entra un prompt y sale la marca. | input, output | 16:9 9:16 | 7.67 s |
| `remocn/node-trail` | Rastro de nodos | Un prompt que se expande en un pipeline de varios pasos (guion, escenas, render, publicación). | placeholder, promptLabel, headline, boardName | 16:9 9:16 | 6.43 s |
| `remocn/opencode` | OpenCode | Mostrar la TUI de OpenCode como superficie de marca en una demo de desarrollo. | placeholder, query, agentName, modelName, provider | 16:9 9:16 | 5 s |
| `remocn/prompt-restyle` | Reestilo por prompt | Mostrar cómo un prompt de IA cambia un texto: instrucciones que agrandan, ajustan y estilizan un titular. | headline, highlight | 16:9 9:16 | 5.33 s |
| `remocn/prompt-swell` | Prompt que se expande | Video de lanzamiento de un constructor de sitios con IA: entra un prompt y sale una landing terminada. | prompt, url | 16:9 9:16 | 5.2 s |
| `remocn/prompt-to-app` | Prompt a app | Lanzamiento de un constructor de apps con IA: prompt, plan, escritura de archivos y sitio terminado en una toma. | doneMessage, projectName, deployUrl, siteName, siteEyebrow, siteHeadline, siteBody | 16:9 9:16 | 10.47 s |
| `remocn/query-cascade` | Cascada de búsquedas | Lanzamiento de búsqueda o motor de respuestas: la pregunta que importa entre muchas. | hero, term, answerBefore, answerAfter, showLogo | 16:9 9:16 | 5.67 s |
| `remocn/telegram-chat-flow` | Conversación estilo Telegram | La escena debe leerse como Telegram: burbujas azules con cola, hora dentro de la burbuja y doble tilde. | messages, contact | 16:9 9:16 | 12 s |
| `remocn/terminal-cursor-zoom` | Zoom al cursor de terminal | Un solo comando de instalación es todo el momento y debe leerse en recorte vertical o pantalla chica. | command, prompt, title, zoom | 16:9 | 3 s |
| `remocn/terminal-simulator` | Simulador de terminal | Demo de instalación de una CLI (npm install, npx…, salida de compilación). | prompt, title, charsPerFrame, chunkSize | 16:9 9:16 | 8 s |
| `remocn/v0` | v0 de Vercel | Mostrar el compositor de v0 como superficie de marca en una demo de UI generativa. | greeting, placeholder, prompt, modelName, projectName | 16:9 9:16 | 5 s |
| `remocn/voice-agent` | Agente de voz | Lanzamiento de una IA de voz: llamada en vivo, interrupción del agente y llamada a herramienta. | agentName, agentRole, callerName, callerLine, summaryTitle, summaryStatus, startSeconds | 16:9 9:16 | 11.33 s |
