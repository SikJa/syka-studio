# Bloques de la isla: Transiciones

3 bloques probados en Syka: material para partir, no escenas para repetir. **Antes de escribir tu escena:** (1) elegí dos o tres de la tabla por "Qué hace"; (2) leé su código con `syka_skills` (`name: "syka-html-motion"`, `file: "blocks/remocn/<id>.remocn.js"`, sin el `remocn/` del id): la función del componente tiene el layout, los tiempos en cuadros (30 por segundo), las curvas y los detalles que a mano no salen; (3) armá tu pieza con `useGsap` tomando de cada uno lo que sirva (cómo portar: syka-html-motion, sección blocks) y anotá en SPEC (PIEZAS) "de <id>: <qué tomaste>". Leer esta tabla sin abrir el código no alcanza: lo que sirve está en el código.

Si uno ya es la escena tal cual, montalo entero: copiá sus `needs` (catalog.json, mismo id) a `bloques/` del proyecto y pasale id, start, end y props. "Toma del proyecto" nombra los textos y datos que recibe por props (lo demás muestra el ejemplo, en inglés). "Mínimo" es lo que dura a velocidad normal; más corto, con `velocidad` en la caja (12 s en 10 s: `velocidad={1.2}`).

| id | Qué es | Qué hace | Toma del proyecto (props) | Formatos | Mínimo |
|---|---|---|---|---|---|
| `remocn/ascii-dissolve` | Disolución ASCII | Dissolve one scene into the next through a drifting field of ASCII glyphs | colorBack, colorFront, cellSize | 16:9 | 1.33 s |
| `remocn/band-open` | Apertura en banda | A horizontal band opens at the center of a stacked headline to reveal a full-frame photo title card | line, src, meta | 16:9 | 1.2 s |
| `remocn/push-through` | Empuje a través | Dolly through the outgoing scene while the next one approaches from the depth | zoom, blur | 16:9 | 1.33 s |
