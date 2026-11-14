# Receta de fábrica: video de YouTube

Edita una grabación de una persona hablando en un video de YouTube: recortes,
ritmo, b-roll, títulos de capítulo y subtítulos.

Se usa con `syka_receta action:usar slug:youtube`, que arma en `00 Plan` los documentos que el agente completa y cambia a su manera: `BRIEF.md`, y `SPEC.md`:

- **Brief**: la idea, el público, qué se recorta, cuánto gráfico, la música, y
  el material: el video fuente y su transcripción real. Lo que se ve y se
  corta sale de lo que se dice, con sus tiempos.
- **SPEC**: gancho, intro, un bloque por idea y cierre, con sus planos (plano
  medio o primer plano), los gráficos y el b-roll.
- **Revisión** en `REVISION.md`, con los controles de la receta comprobados.

Acá los cortes secos están permitidos: son parte del ritmo de un video
hablado. Las reglas completas están en `receta.json`.
