# Bloques de la isla: Fondos animados

39 fondos gsh: los degradados animados (WebGL) que los bloques de la isla usan de telón, probados en Syka. Se dibujan en nativo debajo de la escena, así que el texto y lo que pongas después quedan encima, y se mueven solos todo el tiempo que estén montados (hasta 60 s).

**Para un fondo animado, montá uno de estos antes de dibujar uno propio:** un degradado hecho a mano con CSS queda chato al lado de estos, que tienen grano, deformación y luz. Nunca armes el fondo con manchas de luz difusas de colores (glows o `radial-gradient` azules, violetas, turquesas o verdes sobre oscuro): está prohibido (syka-oficio, Prohibidos de fábrica). Probá dos presets con `capture` y quedate con el que deje leer el texto.

**Solo, como fondo de una escena** (`remocn/fondo-gsh`): copiá sus `needs` (catalog.json) a `bloques/remocn/` del proyecto y montalo primero en la escena, con el texto o la pieza después:

```tsx
import FondoGsh from "./bloques/remocn/fondo-gsh";
<FondoGsh id="fondo" start={0} end={6} width={1920} height={1080} props={{ preset: "velvet-hour" }} />
```

En vertical, `width={1080} height={1920}`: el fondo toma la proporción de la caja. `props`: `preset`; `params` cambia lo que quieras del preset (`colors` en lista de claro a oscuro, `background`, `speed`, `warp`, `blur`, `grain`, `seed`), por ejemplo los colores de la marca; `timeScale` (0.5 = a la mitad de velocidad, más calmo detrás de texto); `timeOffset` (segundos de arranque).

**Debajo de otro bloque de la isla:** los que traen fondo gsh (`isla-gsh.tsx` en sus `needs`) lo cambian con `props.ground` (un preset de acá) y `props.groundParams`.

**Como referencia:** el motor y los presets están en `blocks/remocn/isla/gsh-motor.remocn.js` (`GSH_PRESETS`); para un fondo propio con otra forma, tomá de ahí la idea y armalo con `useGsap` o un `<surface>`.

Elegí por la marca y por dónde va el texto (la descripción dice qué parte queda libre). Los violetas y azules saturados y los neones son de los degradados que syka-oficio pide evitar salvo que la marca los use; detrás de texto, los más quietos (`low-orbit`, `velvet-hour`, `charcoal-satin`, `garnet`, `lunar`, `europa`) con `timeScale` bajo. Anotá en SPEC (PIEZAS) qué fondo usaste y qué le cambiaste.

| preset | Qué se ve | Tipo | Colores | Base |
|---|---|---|---|---|
| `afterhours` | Cinta ancha rosa, violeta y celeste que ondula en diagonal. Arriba a la derecha y abajo quedan libres. | ribbon | #ff2e88 #7a5cff #2ee6ff | #050308 |
| `blue-hour` | Eclipse azul: anillo de luz en el centro. El texto va arriba o abajo del anillo, no encima. | radial-glow | #eef8ff #8fd0f5 #3d6fd0 #1b1846 | #010309 |
| `charcoal-satin` | Satén gris y blanco en pliegues diagonales. Sobrio, con textura en todo el cuadro. | silk | #5c6270 #ffffff #a9b0bd | #050506 |
| `cobalt-rise` | Horizonte azul y blanco que sube desde abajo, con tramado. La mitad de arriba queda libre. | dither-burst | #14208f #2e5bff #9fbcff #f4f6ff | #020309 |
| `coldlight` | Destello celeste que estalla desde abajo a la izquierda, con tramado. La derecha queda libre. | dither-burst | #0b3a52 #1aa3c8 #a7ecff #f2fdff | #020406 |
| `comet` | Rayos turquesa que convergen en un punto a la derecha. La izquierda queda libre. | beam | #e8fffb #4fe0d0 #0d6f8a | #02060a |
| `copper` | Cobre líquido con remolinos y brillos. Cargado: pide texto grande y corto. | chrome | #b8562a #ffd9bf #ffb070 | #060302 |
| `corona` | Eclipse cálido (crema y naranja) a la derecha. La izquierda queda libre. | radial-glow | #fff6e6 #ffc47b #c9543a #2a1430 | #020101 |
| `cyan-drift` | Bandas turquesa con grano que corren en horizontal. Cargado. | grain | #e9fffd #7ff5e8 #22b8d8 #0b2a4a | #010509 |
| `earthshine` | Arco azul de un planeta abajo. Arriba queda libre. | limb | #e8f4ff #4aa3ff #1d4fd6 #06143a | #02040a |
| `ember` | Eclipse naranja que asoma abajo. Arriba queda libre. | radial-glow | #ffe9cc #fe9e50 #d6472e #5a0d22 | #0a0302 |
| `europa` | Borde celeste de un planeta en la esquina de abajo a la derecha; casi todo negro y libre. | limb | #f0fbff #a6e4ff #3d9bd6 #0a2a40 | #01040a |
| `film-blue` | Bandas azules en diagonal con grano de película. | grain | #d9f1ff #5fb4e6 #2b5fbe #14204a | #03070f |
| `flood` | Haz de luz azul que baja vertical por el centro. Los costados quedan libres. | beam | #e8f2ff #7fb2ff #2457e6 #081a4a | #01030b |
| `garnet` | Seda bordó oscura con brillos finos rosados. Sobrio. | silk | #b0102a #ffc2a8 #ff4d7a | #080203 |
| `glasswork` | Fondo claro (casi blanco) con una cinta azul y violeta fina. Texto oscuro. | spectrum | #9fb2ff #3552ff #1a2a9e #b08cff | #eef0f6 |
| `greenhouse` | Grilla de cuadrados verdes que se encienden, como píxeles. Tecnológico. | pixel-glass | #dcfff4 #55e6bd #0e9a7e | #010605 |
| `hearth` | Resplandor naranja que sube desde abajo, como brasas. Arriba queda libre. | rise | #fff0dc #ff8a3a #9c2f14 #2a0c07 | #050303 |
| `iris` | Anillo chico con brillo cálido y violeta en el centro, sobre negro. | halo | #fff6e8 #ffc66b #ef4f86 #4058ff | — |
| `kiln` | Horizonte de fuego naranja y crema abajo, con tramado. Arriba queda libre. | dither-burst | #5c0a02 #e2340c #ff9a3a #ffe9c7 | #060201 |
| `kiruna` | Aurora verde en cortinas sobre un horizonte en el medio. | aurora | #dcfff4 #55e6bd #0e9a7e #04332b | #010605 |
| `lantern` | Arco dorado detrás de un vidrio acanalado vertical. | fluted | #3d2304 #b8650c #ffb340 #fff1c9 | #060401 |
| `low-orbit` | Casi negro con un hilo turquesa de horizonte. El más quieto: deja todo el cuadro al texto. | limb | #effffb #56e3d6 #0f8c9c #04242e | #010405 |
| `lunar` | Anillo plateado chico arriba a la derecha; mucho negro libre. | limb | #ffffff #c9d3e6 #5a6b8c #141b2b | #030407 |
| `mercury` | Metal líquido plateado con reflejos. Cargado. | chrome | #8c929c #ffffff #4a5060 | #040506 |
| `nightfold` | Borde violeta de un planeta en diagonal. | mist | #f1dcff #a77bff #3d2aa6 #120d33 | #040309 |
| `nova` | Estallido de rayos dorados en el centro. Para un golpe, no para leer encima. | beam | #fffaf2 #ffd07a #ff6a3d #3a0a1a | #050203 |
| `paper-crease` | Fondo claro de papel con un pliegue azul suave. Texto oscuro. | mist | #6e8dff #a9b9ff #d9defa #1a1f4a | #eeece8 |
| `petal-arc` | Cintas de neón rosa, violeta y turquesa que se cruzan. | spectrum | #8a3cff #ff4fb8 #2fd8d0 | #050208 |
| `polar` | Aurora verde ancha en la mitad de abajo. | aurora | #dcffee #43d9a8 #12685d #0a1d30 | #010307 |
| `projector` | Haz de proyector azul que se abre desde abajo en el centro. | beam | — | — |
| `refraction` | Línea de arcoíris, como un prisma, que cruza en diagonal sobre negro. | spectrum | — | — |
| `riptide` | Bruma turquesa con una curva clara en diagonal. | mist | #e6fffb #43e0cf #0b6f74 #032224 | #020607 |
| `solar-wind` | Aurora rosa y violeta sobre un horizonte. | aurora | #ffe2f2 #e879c9 #5b309b #120a2a | #040208 |
| `solstice` | Eclipse grande y dorado a la derecha. La izquierda queda libre. | halo | #fff6dc #ffc85a #e0782a #5a2410 | #050302 |
| `spectral-sea` | Bandas turquesa en diagonal con grano. | grain | #c8f5ec #33b5b5 #0a5f94 #132a5a | #00060c |
| `spotlight` | Foco blanco que cae desde arriba en el centro, como un escenario. | beam | #ffffff #b7c3d9 #3a4766 | #04040a |
| `static-sunset` | Bandas naranja y rojo en diagonal con grano. | grain | #ffd9a8 #f58c3d #d23e4c #6a1f6e | #0a0510 |
| `velvet-hour` | Azul noche con dos bordes finos (rosa arriba, violeta abajo). Tranquilo. | silk | — | — |
