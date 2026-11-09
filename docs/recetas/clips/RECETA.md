# Receta de fábrica: clip de un video largo

Saca un clip vertical que se sostiene solo a partir de un video largo ya
grabado: podcast, directo, charla o video de YouTube.

**No es editar el video completo.** Para editar una grabación entera están las
recetas de YouTube (horizontal) y vertical. Acá el trabajo es encontrar el
momento, recortarlo y adaptarlo a 9:16.

Se usa con `syka_receta action:usar slug:clips`, **un plan por clip**:

1. **Brief**: qué momentos se buscan (los más fuertes, un tema, uno ya
   elegido) y para qué red.
2. **Material**: el video largo y su transcripción real (`media_transcribe`).
3. **Historias = candidatos**: tres momentos desde la transcripción, cada uno
   con el tramo del original (inicio y fin), la frase de gancho y por qué se
   sostiene solo. La persona elige cuál se arma.
4. **Escenas**: gancho (puede ser una frase que en el original viene después),
   una idea completa y cierre en una frase cerrada.
5. **Construir y gate**: reencuadre siguiendo la cara, subtítulos grandes y
   texto del gancho.

Controles propios: que el clip se entienda sin contexto, que empiece y termine
en una frase completa, y que la cara quede dentro del cuadro todo el tiempo.
Las reglas completas están en `receta.json`.
