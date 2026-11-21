---
name: syka-dialogue-edit
description: Cortar el diálogo de una persona que habla (directo, podcast, cabeza parlante, clip) sacando pausas, muletillas, arranques fallidos y tomas repetidas sin romper su ritmo, y encuadrar una grabación de pantalla sobre lo que hay que ver. Usar en clips, videos de YouTube y verticales hechos con material grabado.
---

# Diálogo y pantalla

Adaptado de las skills `dialogue-pass` y `frame-screen` de Alex (@The_Alex) y Forward Future, licencia MIT (`docs/licenses/alex-editing-skills.txt`).

## Contract

Syka entrega una composición nativa editable. Los cortes son rangos del original que se conservan; el original nunca se modifica. El pedido manda el ritmo y qué pasajes se protegen. Mezcla, color, música, material de apoyo y subtítulos solo si se pidieron o la receta los pide.

## Pasada de diálogo

Hacé que la charla se siga mejor solo con cortes. Mantené lo que quiere decir quien habla, el orden de lo que se dice y la sincronía entre pistas.

- **Medí antes de cortar.** `media_transcribe` da cada palabra con su tiempo; `media_waveform` da los silencios como rangos en segundos. Un hueco en la transcripción puede tener habla o una acción: mirá el cuadro (`media_grab`) antes de sacarlo.
- **Arranques fallidos y tomas repetidas:** si una frase se corta y la siguiente la dice completa, quedate con la completa. Compará lo que dice cada versión, sobre todo correcciones, matices y cambios de idea. Conservá la repetición que da énfasis y la respuesta de la otra persona.
- **Charla de producción** ("¿se escucha?", "esperá que cargo esto", indicaciones al chat o al equipo): afuera cuando lo que la rodea se entiende sin ella.
- **Una línea casi inaudible** entre diálogo normal: sacá la línea entera y la espera que la rodea. Conservá un susurro buscado o una respuesta baja que el público necesita.
- **Pausas:** acortá la que solo demora la frase siguiente. Dejá aire para pensar, reaccionar, respirar o mostrar algo en pantalla. En un clip para redes, los silencios de más de 0,4 s se cortan en seco salvo que sean el remate.
- **Muletillas** ("eh", "este", "o sea", "bueno"): afuera cuando la frase fluye mejor sin ellas. A veces sostienen una duda o el turno de habla; decidí con las palabras, el sonido y la imagen.
- **Cortes dudosos:** si sacar un pasaje puede cambiar el sentido o perder una reacción, no lo cortes solo: anotalo en el SPEC o en la respuesta con las palabras en juego.

### Empalmes

- El corte de imagen va seco; en el audio, un fundido cruzado centrado de 2 cuadros en cada empalme evita clics y saltos de ambiente.
- Si el ambiente cambia mucho entre los dos lados, alargá el fundido o dejá el corte seco si es lo que se pidió.

### Comprobar

- Escuchá cada empalme en contexto o, si no podés escuchar, revisá en la transcripción que cada palabra quede entera y que preguntas y respuestas sigan teniendo sentido. Decilo en limpio si no lo escuchaste.
- Buscá palabras cortadas y arranques repetidos que hayan quedado por los cortes.
- Después de cortar, los subtítulos se remapean con `syka_captions_retime` sobre la transcripción existente; no se vuelve a transcribir.

## Encuadre de pantalla

Encuadrá la grabación de pantalla sobre lo que el público necesita ver. Lo que se dice, la acción en pantalla y el pedido deciden qué tan cerca.

- **Cerca** para que un texto se lea o un gráfico y sus etiquetas se entiendan. En vertical, lo importante tiene que leerse a 360 px de ancho.
- **Abierto** para mostrar cómo se relacionan dos ventanas o dónde está un control.
- **Sostené** el encuadre útil aunque el puntero se mueva un poco; reencuadrá cuando la atención tiene que cambiar de lugar, no en cada movimiento.
- **Con la cara en un recuadro:** encuadrá la pantalla pensando en el recuadro, para que no tape la acción.
- Para ubicar qué se ve en cada momento: la transcripción dice qué se nombra y cuándo, `media_grab` muestra la pantalla en ese segundo, y el recorte se hace con el tamaño, la posición y los keyframes del `<video>` (`docs/reference/jsx/video.md`, `keyframes.md`).
