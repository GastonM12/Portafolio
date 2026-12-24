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

## Regla de los tres materiales

Todo lo que se mueve es papel, tinta o punto. Si un efecto no es ninguno de los tres, no entra.

| Material | Qué hace | Dónde |
|---|---|---|
| **Punto** | Forma, se deshace, crece | Retrato, bordes entre secciones, cambio de tema, paso entre proyectos, proceso |
| **Tinta** | Se corre de registro, entinta desde donde entra el mouse | Títulos, botones, texto del perfil |
| **Papel** | Se arranca, se pega encima, cae | Carga, papel picado, trayectoria, cintas, papelitos del contacto |

## Tipografía

Una sola familia: **Archivo**, de la fundición argentina Omnibus-Type. Es variable en peso y en ancho (62 a 125). Los títulos se componen como en los afiches de tipos de madera: la altura es fija y cambia el ancho de letra hasta que la línea llena la hoja.

## Color

Papel celeste, tinta negra y tinta roja. El rojo sale del vivo de la chomba de la foto. El blanco es papel sin imprimir.

## Formas

- El papel tiene esquinas rectas.
- Los calcos son redondos o pastilla.
- No hay un punto intermedio, ni sombras difuminadas.

## Movimiento

- **Protagonista:** el retrato. Todo lo demás lo acompaña.
- Micro 160 ms, entradas 600 ms, hojas 900 ms. Una sola curva: `cubic-bezier(.22, 1, .36, 1)`.
- Nada se mueve solo encima de un texto. Las cintas avanzan con el scroll.
- Con «reducir movimiento» activado, o con el botón del pie, el sitio queda quieto y se lee completo.
