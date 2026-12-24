# Diseño del portafolio

Notas de diseño: de dónde sale cada decisión y qué reglas sigue el sitio.

## Brief

- **Qué es y para quién.** El portafolio de un desarrollador full stack de Santa Fe que hace sistemas de flotas, facturas y stock. Lo abre alguien que ya vio cincuenta portafolios ese día.
- **Tres adjetivos.** Callejero, directo, de oficio.
- **Objeto real.** El afiche de imprenta pegado en la calle: papel de color, dos tintas, trama gruesa y papelitos para arrancar con el teléfono.
- **Concepto.** Un «se ofrece» que está vivo: de cerca son puntos, de lejos es una persona.
- **Qué no queremos.** Fondo negro con neón, tarjetas de vidrio, degradados violetas, una terminal falsa ni tres tarjetas con ícono.

## Las direcciones que se evaluaron

1. **Afiche vivo** (elegida). El sitio es el afiche. Usa la cara real de Gaston, y el punto de la trama sirve de lenguaje para todo lo demás.
2. **Hoja de ruta.** El scroll es un viaje de camión y cada sección, una parada con remito. Muy atada a un solo trabajo. Sobrevive como ilustración en el afiche de GIAMA.
3. **El sistema.** El portafolio se maneja como un ERP, con tablas y filtros. Honesta pero fría: muestra el producto y esconde a la persona.

## Referencias

Se miraron con el sitio ya armado, para compararlo con lo que hoy se destaca. Salen de la [galería de Framer](https://www.framer.com/community/gallery/categories/portfolio/).

- **Se tomó.** De [Hey Adam](https://www.framer.com/community/gallery/hey-adam/), el contacto como una oración para completar. Acá es un cupón para recortar.
- **Coincide con lo que ya estaba.** El nombre gigante que cruza la foto ([Luuk Wallshot](https://www.framer.com/community/gallery/luuk-wallshot/)), los bordes de sección con forma propia ([Cactus District](https://www.framer.com/community/gallery/cactus-district/)) y la letra variable para jugar ([Muhittin Güneş](https://www.framer.com/community/gallery/muhittin-g-ne/)).
- **Se descartó.** El collage de papeles sueltos alrededor del texto ([Valentin Lauzier](https://www.framer.com/community/gallery/valentin-lauzier-v26/)): acá competiría con el retrato.

## Regla de los tres materiales

Todo lo que se mueve es papel, tinta o punto. Si un efecto no es ninguno de los tres, no entra.

| Material | Qué hace | Dónde |
|---|---|---|
| **Punto** | Forma, se deshace, crece | Retrato, bordes entre secciones, cambio de tema, visor de la caja, paso entre capturas, proceso |
| **Tinta** | Se corre de registro, entinta desde donde entra el mouse | Títulos, botones, texto del perfil |
| **Papel** | Se arranca, se recorta, se pega encima, cae, sale impreso | Carga, papel picado, ticket de REOS, trayectoria, cintas, cupón y papelitos del contacto |

## Tipografía

**Archivo**, de la fundición argentina Omnibus-Type, para todo el sitio. Es variable en peso y en ancho (62 a 125). Los títulos se componen como en los afiches de tipos de madera: la altura es fija y cambia el ancho de letra hasta que la línea llena la hoja.

Los nombres muy cortos se repiten como un eco en tintas más claras (Ray). El eco es decorativo: un lector de pantalla lee el nombre una sola vez.

El ticket de REOS es la única excepción: va en **Chivo Mono**, de la misma fundición, porque los tickets se imprimen con letra de ancho fijo.

## Color

Papel celeste, tinta negra y tinta roja. El rojo sale del vivo de la chomba de la foto. El blanco es papel sin imprimir.

El tema oscuro es papel negro. Las secciones cambian de papel, pero los afiches de la trayectoria siguen de color, porque son impresos pegados en la pared. La sección de proyectos es roja en los dos temas y la de REOS usa la terracota de su marca, que no aparece en ningún otro lado.

Los colores se definen en tres capas en `src/styles/tokens.css`: primitivos, semánticos y de componente. Fuera de ese archivo no hay colores sueltos.

## Formas

- El papel tiene esquinas rectas.
- Los calcos son redondos, pastilla o estrella de oferta.
- No hay un punto intermedio, ni sombras difuminadas.

## Sección por sección

| Sección | Idea | Qué se puede hacer |
|---|---|---|
| Portada | GASTON se imprime detrás del retrato y MORI adelante. La presentación va en la banda negra, para no escribir sobre la cara. | Hacer explotar los puntos con un clic |
| Perfil | El texto se entinta a medida que se lee, con viñetas en lugar de íconos | |
| REOS | El proyecto principal, contado en su propio ticket | Bajar para imprimir el ticket, leer un renglón con el láser, escanear el QR |
| Trayectoria | Cada trabajo es un afiche que tapa al anterior | |
| Proyectos | Una prensa: la captura nueva se imprime sobre la vieja | Mirar la trama con la lupa, recorrer la lista con las flechas |
| Herramientas | Calcos con peso real | Agarrarlos, tirarlos, separarlos por grupo |
| Cómo trabajo | Una sola captura, el mostrador de REOS, que gana definición en cada paso | |
| Formación | Los cursos van en cintas que avanzan con el scroll | |
| Contacto | Los puntos vuelven y escriben HOLA. Un cupón arma el mensaje y, al cortarlo, asoma el afiche rojo que estaba pegado abajo | Completar el cupón, arrancar papelitos, copiar el correo, abrir el chat |

### El ticket de REOS

REOS factura, pesa e imprime tickets, así que la sección usa esos mismos objetos en vez de una lista de funciones.

- **La caja** está fija abajo y el papel sale de ella con el scroll. Como el papel y el scroll van para el mismo lado, no hace falta explicar nada.
- **El láser** marca la altura de lectura y sigue al mouse cuando está arriba del papel. El renglón que toca se imprime en negativo y elige la captura.
- **El visor** muestra primero el nombre y después el dato: `BALANZA` y `1,450 KG`. Es la misma idea del sitio, puntos que de lejos dicen algo.
- **El formato** copia el ticket que imprime el sistema: la letra en el recuadro, el total, la caja de transparencia y el QR, que se puede escanear.
- **Las capturas** son del sistema real, con un comercio de ejemplo. No hay datos de ningún cliente.

## Movimiento

- **Protagonista:** el retrato. Todo lo demás lo acompaña.
- **El retrato no reacciona al mouse.** Girar o apartar los puntos deformaba la cara. El mouse mueve las letras del nombre, el papel picado y el HOLA del contacto.
- **Cantidad.** La guía recomienda uno o dos efectos fuertes y el pedido era tener muchos. Por eso existe la regla de los tres materiales: hay muchos efectos, pero hablan un solo idioma.
- Micro 160 ms, entradas 600 ms, hojas 900 ms. Una sola curva: `cubic-bezier(.22, 1, .36, 1)`.
- **Mismo ritmo en cualquier pantalla.** Lo que persigue un valor usa `chase` (`src/lib/frame.ts`), que avanza por tiempo y no por cuadro. Con `lerp` a secas iría al doble de velocidad en una pantalla de 120 Hz.
- Nada se mueve solo encima de un texto: el papel picado cae por detrás y las cintas avanzan con el scroll.
- Con «reducir movimiento» activado, o con el botón del pie, el sitio queda quieto y se lee completo.

## Para que lo use cualquiera

- Nada importante depende de arrastrar: siempre hay un clic o una tecla que hace lo mismo.
- El calco del chat no aparece donde taparía algo: ni sobre la caja de REOS ni sobre los botones de contacto. En el contacto hay una fila fija que lo abre.
- Con el teclado, cada renglón del ticket es un botón que lo lleva hasta el láser.
- Los textos cumplen un contraste mínimo de 4,5:1, o 3:1 si son grandes.
- Los botones y enlaces principales miden al menos 44 px de alto.
- Sin WebGL, o si el retrato tarda más de seis segundos, aparece el mismo retrato ya impreso como imagen.

## Navegadores

Se probó en Chromium, en Firefox y en WebKit, el motor de Safari y de todos los navegadores del iPhone. Dos diferencias de WebKit están resueltas en `src/lib/type.ts`, y conviene pasar por ahí para medir o dibujar texto:

- **El lienzo no tiene `fontStretch`.** Lee el ancho de letra del estilo del propio `<canvas>`, y solo si está puesto en la página.
- **No informa el aire lateral de las letras.** Se busca en los píxeles. Sin eso, los títulos grandes no llegan a los márgenes.
