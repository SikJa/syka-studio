# Bloques de la isla: Transiciones

3 bloques probados en Syka. Elegí por "Usar cuando"; la ficha completa (props, evitarCuando, needs) está en catalog.json con el mismo id. Copiá los `needs` a `bloques/` del proyecto y montalo con id, start, end y props (syka-html-motion, sección blocks).

La columna "Toma del proyecto" nombra los textos y datos que le pasás por props; lo que no le pases muestra el ejemplo, en inglés. "Mínimo" es lo que dura a velocidad normal: si la escena es más corta, pasale `velocidad` a la caja (12 s en 10 s: `velocidad={1.2}`); si es más larga, queda quieto en su último cuadro.

| id | Qué es | Usar cuando | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/ascii-dissolve` | Disolución ASCII | Estética retro, de terminal o de impresión. | colorBack, colorFront, cellSize | 16:9 | 1.33 s |
| `remocn/band-open` | Apertura en banda | Placa de título donde una palabra se abre sobre una foto. | line, src, meta | 16:9 | 1.2 s |
| `remocn/push-through` | Empuje a través | La narración profundiza en un tema: zoom a una función, entrada al producto. | zoom, blur | 16:9 | 1.33 s |
