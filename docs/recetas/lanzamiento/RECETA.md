# Receta de fábrica: lanzamiento de producto

Un film corto (15–40 s) que presenta un producto o una función con su UI real:
gancho, presentación, demo, resultado y cierre con logo.

Se usa con `syka_receta action:usar slug:lanzamiento`, que arma en `00 Plan` los documentos que el agente completa y cambia a su manera: `BRIEF.md`, `HISTORIAS.md` y `SPEC.md`:

- **Brief**: la idea, el producto, antes y después, el cierre y el canal.
- **Tres historias** distintas (mundo, recurso y forma diferentes), la
  recomendada primero. Si la persona dijo que no preguntes, se construye la
  recomendada.
- **SPEC**: la pieza en números (look, movimiento, planos y sonido), con los
  prohibidos de fábrica, de la receta y de la persona.
- **Revisión** después de cada render, en `REVISION.md`, con los controles de
  la receta comprobados.

Las reglas completas (estilo, sonido, ritmo y controles) están en
`receta.json`. Para tu propia versión, copiala con otro nombre: las recetas de
fábrica no se modifican.
