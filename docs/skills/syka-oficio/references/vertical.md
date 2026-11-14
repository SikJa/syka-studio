# Vertical para redes (9:16)

Se hace a 1080×1920 cuando el pedido o la red lo piden. Una pieza horizontal no se achica adentro: se recompone. Números tomados, con cambios, de la guía vertical de HyperFrames (HeyGen, Apache 2.0) y de la receta vertical de Syka.

## La interfaz de la app tapa el cuadro

En 1080×1920:
- **Arriba, 0 a 168 px:** nada (barra de estado y de búsqueda).
- **Franja útil, 168 a 1330 px:** toda palabra y el producto van acá.
- **Abajo, de 1330 px para abajo:** sigue el fondo de la escena, sin elementos propios: ni texto, ni bandas, ni barras, ni texturas en movimiento. Ahí la app pone el texto de la publicación, el usuario y los botones.
- **Derecha, el 15 %:** ningún texto bajo la columna de botones.

Los anuncios y algunas apps reservan más abajo: fijate para qué red es. Los subtítulos quemados van en la parte baja de la franja útil, nunca debajo de 1330 px.

**Lo vacío:** la mitad de abajo no queda vacía porque el contenido llena la franja útil, apilado, no porque se agregue algo debajo de 1330 px. Si arriba de 1330 px sobra aire, agrandá el sujeto, subí la tipografía o bajá el bloque principal hasta cerca de 1330 px. Rellenar abajo con una banda o una textura es un prohibido.

## El primer segundo

- El cuadro 0 es la miniatura y el gancho: una cara, el resultado, o una frase fuerte ya en pantalla. Nunca negro, nunca un logo.
- El que mira decide en un segundo si se queda: el cambio o la pregunta llegan en el primer beat.
- Muchos miran sin sonido: el gancho se entiende sin audio, y lo hablado va subtitulado.

## Diseño

- Un sujeto, centrado, apilado en vertical. Paneles lado a lado y gráficos anchos se rearman como una secuencia vertical.
- Tipografía más grande que en horizontal: títulos unas 1,35 veces su tamaño horizontal (del 6 al 9 % del alto, unos 115 a 170 px). Nada que haya que leer debajo de 28 px.
- Un límite fijo de palabras por línea: unas 5 para una afirmación. Se cortan palabras, nunca se achica la letra.
- Cara a cámara: acercamientos en el énfasis, b-roll cortado en la frase, la cara nunca debajo de una tarjeta.

## Ritmo

Más rápido que horizontal: planos de 1 a 2 s, un momento nuevo cada 2 a 4 s, el remate antes de que pase el dedo. Volver del último cuadro al primero en loop es una elección, no algo por defecto.

## Plantilla de SPEC para vertical

```text
FORMATO:   1080x1920, 30 fps; franja útil 168–1330 px; derecha libre 162 px; abajo de 1330 solo el fondo
TIEMPO:    __ s x 30 = __ cuadros; BPM __, __ cuadros por beat
GANCHO:    cuadro 0 = ________ (lo que se ve sin sonido)
TÍTULOS:   ____ px (6–9 % del alto), máx. 5 palabras por línea; mínimo legible 28 px
PLANOS:    1–2 s cada uno; un momento nuevo cada 2–4 s
```
