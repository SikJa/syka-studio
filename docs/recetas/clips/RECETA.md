# Receta de fábrica: clip de un video largo

Saca un clip vertical que se sostiene solo a partir de un video largo ya
grabado: podcast, directo, charla o video de YouTube.

**No es editar el video completo.** Para editar una grabación entera están las
recetas de YouTube (horizontal) y vertical. Acá el trabajo es encontrar el
momento, recortarlo y adaptarlo a 9:16.

Se usa con `syka_receta action:usar slug:clips`, **un plan por clip**. La receta
arma en `00 Plan` los documentos que el agente completa y cambia a su manera: `BRIEF.md`, `HISTORIAS.md` y `SPEC.md`:

- **Brief**: qué momentos se buscan (los más fuertes, un tema, uno ya elegido),
  para qué red, y el material: el video largo en `01 Crudos` y su transcripción
  real.
- **Momentos candidatos** (en `HISTORIAS.md`): tres o más desde la transcripción,
  cada uno con el tramo del original, la frase de gancho y por qué se sostiene
  solo.
- **SPEC**: reencuadre siguiendo la cara, subtítulos grandes, texto del gancho,
  y la zona segura en píxeles.
- **Revisión**: los controles de la receta, comprobados y anotados en
  `REVISION.md`.

**Oficio de edición** (desde la revisión 3): buscar el gancho en todo el video
y no en el primer tema útil, 25 a 45 s, silencios cortados en seco,
acercamientos en los énfasis, título fijo arriba con el gancho, palabra clave
de cada subtítulo en el color de acento, y el cuadro 9:16 lleno (la cara o la
pantalla recortada y legible, nunca la pantalla entera achicada).

Controles propios: que el clip se entienda sin contexto, que empiece y termine
en una frase completa, que la cara quede dentro del cuadro todo el tiempo, que
los primeros 3 s tengan la frase más fuerte y que no haya franjas vacías.
Las reglas completas están en `receta.json`.
