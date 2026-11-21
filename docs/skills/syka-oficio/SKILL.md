---
name: syka-oficio
description: "Oficio de un video nuevo: SPEC con números en vez de adjetivos, la lista de prohibidos (lo que hace que un video se vea generado), los números de movimiento y la revisión como director. Usar al construir y al revisar cualquier pieza nueva de motion, lanzamiento o vertical."
---

# Oficio: números, prohibidos y revisión

## Contract

Un adjetivo deja el hueco que el modelo llena con lo de siempre: fondo oscuro, brillo, texto chico flotando, todo entrando con fade. Cada adjetivo convertido en número es una decisión que se le saca a esos valores por defecto. Esta skill da tres herramientas para eso, y ninguna es un trámite:

1. **`00 Plan/SPEC.md`** antes de la primera escena: la pieza escrita con números.
2. **La línea PROHIBIDOS** del SPEC: la lista de fábrica, la de la persona, la de la receta y lo que aparezca en cada revisión.
3. **La revisión de oficio** después de cada render: mirar como un extraño, nombrar lo genérico y arreglar primero eso.

Leé sólo la fase necesaria. Las dependencias del índice son condicionales, nunca lecturas recursivas. Una corrección puntual reutiliza decisiones vigentes y su source; no repite brief, investigación ni consulta de producción nueva.

Los números de movimiento y de formato son puntos de partida medidos, no leyes. Una referencia de la persona o una decisión a propósito, dicha en el SPEC, gana para su momento. Lo que pidió la persona, su marca y sus reglas mandan siempre. Los números de oficio están tomados, con cambios, de las guías de HyperFrames (HeyGen, Apache 2.0) y de las recetas de Syka.

## Brief

### El SPEC

Escribilo en `00 Plan/SPEC.md` antes de construir y cambialo cuando una revisión cambie la pieza. Sirve a la historia, nunca al revés: un look que convierte las cosas de la historia en formas abstractas fracasó, por lindo que sea el cuadro.

```text
OBJETIVO:  qué siente o hace el que mira al final, en una frase
FORMATO:   ancho x alto, fps; zona útil en px (la de la receta o la del tipo)
TIEMPO:    segundos x fps = cuadros; con música, BPM y cuadros por beat
LOOK:      fondo (hex, textura y cuánta), tinta, UN acento y dónde puede aparecer;
           tipografía de títulos: familia, peso, tamaño en px, espaciado; la de texto, igual;
           el medio (UI del producto, papel, foto, 3D) con sus números;
           luz y profundidad: sombra (desplazamiento, desenfoque, opacidad), grano %, viñeta %
OBJETOS:   cada cosa que el que mira tiene que reconocer, con el material y los detalles
           que la hacen legible sin rótulo; cada marca, app o herramienta con su logo real
           de la biblioteca (ruta del SVG)
MOVIMIENTO: curvas por rol con nombre (entrada, desplazamiento, salida, cámara);
           duraciones y escalonados en cuadros
PLANOS:    un renglón por plano: cuadros desde-hasta, el único movimiento principal,
           qué se lee (y cuánto tiempo), el sonido, y cómo pasa al siguiente
PIEZAS:    por plano de IA, interfaz, cifras, logo, subtítulos o motion abstracto, los
           bloques de referencia (ids de blocks/isla-<categoría>.md de syka-html-motion)
           y qué tomaste de cada uno; uno montado entero solo si encaja tal cual
PROHIBIDOS: la lista de abajo + los de la persona + los de la receta + los de esta pieza
```

Convertí cada adjetivo del pedido en un número: "premium" no es nada; "fondo #0E0F12 con grano 3 %, títulos Inter 800 a 120 px con -2 % de espaciado, acento #C6FF3D solo en la palabra clave" es una decisión.

### Prohibidos de fábrica

Es donde cae un video generado cuando nadie decidió nada. Cada uno queda prohibido salvo que el material de la marca o una referencia de la persona lo use, y entonces solo como lo usa:

- fondo negro o azul marino vacío con elementos chicos flotando en el medio;
- brillo, bloom, neón, destellos de lente, orbes o anillos que brillan; partículas como decoración;
- **barridos de luz que cruzan tarjetas o textos** (a la persona le resultan horribles), pulsos, respiraciones o flotación en loop en vez de movimiento real;
- degradados violetas o azules, degradados de malla, tarjetas de vidrio; **manchas de luz difusas de colores (azul, violeta, turquesa, verde) sobre azul noche o negro**, hechas con `radial-gradient`, glows o círculos borrosos: a la persona le resultan horribles, no las uses nunca, ni como fondo de una placa;
- fondo crema con serif, palabras en itálica, etiquetas "01 / 02" y mayúsculas chicas en monoespaciada, chips en forma de píldora;
- todo centrado; todo entrando a la vez con fade; cada elemento entrando con fade y subida;
- texto que se mueve mientras se lee; títulos que siguen deslizándose o achicándose después de aterrizar; un zoom lento que se arrastra al final de una escena;
- etiquetas en las esquinas, marcos, corchetes de esquina, lecturas tipo HUD como adorno;
- tres tarjetas en fila, grillas de KPI, un título sobre una captura oscurecida;
- marcadores genéricos ("Agente 1", "App X", un ícono de robot) en lugar de los productos reales con su logo;
- avatares o íconos de relleno: una letra dentro de un círculo de color, iniciales o figuras genéricas para cuentas, personas o equipos. Diseñalos: una foto o ilustración, el logo real de la cuenta o el servicio, o una tarjeta con detalle propio (a la persona le resultan muy feos);
- un logo inventado o dibujado a mano, o el nombre en texto de una marca que tiene su logo en la biblioteca; el logo pegado en una esquina (la marca propia aterriza una vez, con peso, casi siempre al final);
- rellenar la franja de abajo de un vertical (debajo de 1330 px) con bandas, barras, texturas en movimiento u otro adorno para que no se vea vacía;
- abrir con alguien escribiendo en una caja de texto vacía.

## Build

### Movimiento

- **Curvas por rol:** lo que llega aterriza con cola larga (`expo.out`, `power4.out`); un movimiento de cámara o un barrido de color acelera y frena (`power2.inOut`); lo que sale o atraviesa acelera (`power3.in`). El mismo `power2.out` de 0,5 s en todo es lo que hace que un video se sienta generado. Lineal solo para rotación, progreso o velocidad constante a propósito.
- **Movimientos rápidos:** de 0,3 a 0,6 s, con desenfoque de movimiento en la dirección del movimiento cuando el motor lo permite.
- **Llegar lento, salir limpio:** la llegada dura más que la salida; las salidas son entre 40 y 50 % más cortas que las entradas y son un solo movimiento (nunca deslizar, frenar y seguir).
- **Superposición:** lo siguiente empieza cuando lo anterior va por el 30 a 50 %. Todo en fila se ve robótico; todo a la vez, barato.
- **Escalonado:** letras a un cuadro de distancia, palabras de 60 a 120 ms, ítems de lista de 40 a 80 ms.
- **Resortes:** amortiguación 1,0 no rebota; de 0,7 a 0,85 se ve premium; de 0,4 a 0,6, juguetón. Posición y tamaño pueden rebotar; opacidad y color, nunca.
- **Títulos:** un título que aterrizó queda quieto; el movimiento pasa al siguiente elemento o a la cámara. Variá la entrada dentro de la pieza: palabra por palabra con desenfoque de 6 px a 0 en 0,13 s; palabra por palabra de gris claro a tinta; la línea entera desenfocándose de 8 px a 0; letra por letra para un nombre.
- **Lectura:** una línea se sostiene 0,5 s + 0,3 s por palabra; la última de la pieza, al menos 2 s. Hasta 6 palabras por línea, una línea a la vez.
- **Tamaño:** títulos del 4 al 9 % del alto; frases secundarias del 2,5 al 4 %. Una sola palabra destacada en el acento, y que signifique algo.
- **Ritmo:** contrastá velocidades. Montajes de 0,13 a 0,8 s por corte; una demo sostiene un encuadre de 7 a 10 s mientras la UI actúa; los planos promedian de 1,8 a 3 s con movimiento adentro. Antes del remate, de 0,3 a 0,75 s de espera; el remate va a velocidad normal.
- **Cortes:** en el cuadro más rápido de un movimiento, con la misma dirección y velocidad de los dos lados. Un clic que abre otra pantalla corta en el rebote del clic; la pantalla nueva entra apenas grande y se asienta.
- **Con música:** cuadros por beat = fps × 60 / BPM; calculá cada beat por su índice y redondealo, nunca sumes un beat redondeado. Cortá en el beat; cambiá el diseño en el compás.
- **Movimiento continuo que sí funciona:** la UI del producto trabajando, un video que se reproduce, una órbita lenta del fondo (3 a 5° por segundo). Lo que no: respirar, flotar o pulsar en loop.
- **Partí de piezas probadas:** para UI que actúa (un agente de IA trabajando, un chat, una terminal, una paleta de comandos, un menú con puntero, un cursor que hace clic, notificaciones, logos que entran) y para motion abstracto, cifras, gráficos, logos, subtítulos animados, fondos con movimiento y transiciones entre escenas, antes de escribir la escena leé el índice de su categoría (`syka_skills` con `name: "syka-html-motion"` y `file: "blocks/isla-ia.md"`; también `isla-interfaz`, `isla-cifras`, `isla-graficos`, `isla-marca`, `isla-subtitulos`, `isla-motion`, `isla-producto`, `isla-fondos`, `isla-transicion`) y el código de dos o tres bloques cercanos (`file: "blocks/remocn/<id>.remocn.js"`). Tomá de cada uno lo que le sirva a la pieza (estructura, ritmo, curvas, detalles) y armá la tuya con los textos, colores y logos del proyecto; si uno ya es la escena tal cual, montalo entero. Así cada video sale distinto y no de cero. Una captura real del producto le gana a cualquier maqueta.

### Logos e íconos: siempre los reales

Syka trae más de 2.000 logos en SVG (marcas, apps, herramientas e IA: Claude, Codex, Gemini, Cursor, GitHub, Figma y muchos más). **Mostrá los productos reales y cada uno con su logo real.** Si la pieza habla de software que trabaja con otros productos (asistentes de IA, apps, integraciones, servicios), esos productos aparecen con su nombre y su logo, no como marcadores genéricos ("Agente 1", "Herramienta A"): por ejemplo, una app que junta asistentes muestra Claude, Codex y Gemini con sus logos. Nombrar los productos con los que trabaja algo no es inventar clientes ni cifras: son hechos del producto, y mostrarlos con su logo real es lo que se pide. Lo que no se inventa es quién lo usa, cuánto y con qué resultados. Cada marca, app, herramienta o servicio que aparece o se nombra en pantalla lleva su logo real: buscalo con `syka_resources` (`kind: logos`, `query` con el nombre), importalo con `copy:true` y usá el SVG, en su versión clara u oscura según el fondo. Nunca lo dibujes, nunca lo inventes y nunca dejes solo el nombre en texto cuando el logo existe. Si no está en la biblioteca, decilo y usá el nombre en texto; nunca un logo hecho a mano. Para una escena de integraciones o de productos que se conectan (logos alrededor de un centro, líneas que los unen), partí de `chord-ring`, `transit-lines` y `collab-lockup` (`blocks/isla-marca.md` e `isla-motion.md`): leé su código y armá la tuya con los SVG reales. El logo de la marca propia que no está en la biblioteca no se inventa: va el nombre en texto.

### Sonido sobre la imagen

- Los golpes fuertes se guardan para pocos momentos: el gancho, la revelación y el remate. Un video de 15 a 20 s lleva entre 2 y 4.
- Un whoosh queda entre 8 y 12 dB por debajo del golpe principal y por debajo de la música; no va en cada corte, solo en los que tienen un movimiento que lo justifica.
- Clics y pops, más bajos todavía: acompañan, no se escuchan sueltos.
- Medí cada efecto contra la base con `syka_audio_balance` antes de exportar.

### Un tramo quieto

Un tramo sin cambios es una pregunta, no una orden. Si es una espera a propósito (un título que se lee, la pausa antes del remate), queda y lo decís. Si no, adelantá el próximo momento o cortá el tramo. Nunca lo resuelvas con decoración: ni barridos de luz, ni pulsos, ni flotación, ni brillo.

### Chats y mensajes

Cada persona habla siempre desde el mismo lado: quien protagoniza a la derecha, en el color de acento; la otra a la izquierda, en gris. Cada burbuja se pega a su borde y no pasa del 70 % del ancho útil (`imessage-chat-flow` usa 72 %): con letra grande, partí el texto en más líneas antes que ensanchar la burbuja. Una burbuja que llega cerca del borde contrario se lee como del otro lado, aunque el código la alinee bien. En las capturas, todas las burbujas de una persona arrancan del mismo borde.

### Por tipo de video

Leé el archivo del tipo antes de escribir el SPEC: [references/vertical.md](references/vertical.md) para 9:16 (redes). Los demás tipos usan los números de esta skill y los de su receta.

## Review

Después del primer render, y después de cada cambio que toque tiempos o diseño, mirá la pieza como la ve alguien una sola vez, a velocidad normal y casi siempre en un teléfono: como un director exigente, no como el autor orgulloso.

1. **Medí y mirá.** `gate` y `check` encuentran lo roto (texto cortado, tapado, encimado, cuadros vacíos). Después sacá capturas de cada escena apenas empieza y en su mitad, de cada corte (0,2 s antes y después) y de los momentos clave; mirá también una hoja a 360 px de ancho. Del archivo exportado, la crítica de sonido: medida, no escuchada; decilo.
2. **Describí cada cuadro clave en una frase**, como lo haría un extraño, nombrando cada objeto. Un objeto que tendrías que explicar es un P0. ¿Los cuadros, leídos en orden, cuentan la historia? Comparalos con su plano del SPEC.
3. **Nombrá lo genérico.** Cada cosa de la lista de prohibidos que aparezca, o una nueva, va a la línea PROHIBIDOS del SPEC y se arregla antes que nada, con un reemplazo que salga del tema, de la marca o del medio.
4. **Una pregunta por pasada:** ¿se lee como lo que es? ¿El sujeto se separa del fondo? ¿Hay recortes, texto en los bordes o bajo la interfaz de la app? ¿Cada línea dura lo que tardan sus palabras? ¿Algo aparece de golpe sin movimiento, salta en un corte, o todo se mueve a la vez con la misma curva? ¿Con las palabras tapadas, las imágenes solas cuentan lo mismo? ¿Todo se lee a 360 px?
5. **Notas:** una línea por problema, `t=4,2 s · dónde · problema → cambio exacto · qué queda`, con prioridad: **P0** rompe la lectura o el pedido (ilegible, roto, algo genérico en el plano principal); **P1** debilita (un tramo muerto, un remate flojo, un corte que salta); **P2** pulido. Arreglá todos los P0 y los P1 que valgan su tiempo: primero el texto, después los tiempos, después el detalle. Volvé a capturar solo lo que cambiaste. Nunca pongas un puntaje del 1 al 10: un puntaje no encuentra nada que arreglar. Si se siente cargado, sacá un tercio del movimiento y quedate con lo que guía la mirada.
6. **Nota de entrega** en `00 Plan/REVISION.md`, y su versión corta en tu respuesta: las decisiones creativas que tomaste, lo que mediste y lo que solo miraste, lo que nadie comprobó (el sonido se midió, no se escuchó), el plano más flojo y qué cambiarías con más tiempo, y los avisos que dejaste a propósito y por qué. El próximo turno la lee antes de tocar nada.
