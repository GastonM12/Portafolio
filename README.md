# Portafolio de Gaston Mori

El portafolio es un afiche callejero que está vivo: un «se ofrece» en papel celeste y tinta roja, con un retrato hecho de 31.840 puntos que explotan con un clic.

**[Ver el sitio](https://portafolio-six-amber-82.vercel.app)**

![Portada: el nombre en letras rojas enormes y el retrato impreso con trama de puntos](public/og.jpg)

## Qué tiene

- **El retrato.** 31.840 puntos en WebGL2 que llueven, arman la cara, se vuelven papel picado al bajar y escriben HOLA en el contacto.
- **[REOS](https://reos.ar), el proyecto principal.** Un SaaS propio, contado en un ticket que sale de una caja registradora al bajar. Un láser lee cada renglón y cambia la captura.
- **Títulos que llenan la hoja.** Archivo es una tipografía variable: cada línea elige el ancho de letra justo para ocupar todo el renglón, como en los afiches de tipos de madera.
- **Una prensa para los proyectos.** El cambio de captura se imprime con trama, y el mouse funciona como la lupa de un imprentero.
- **Calcos con peso.** Las herramientas caen, se apilan y se pueden agarrar y tirar.
- **Un cupón para recortar.** Se completa como una oración y abre WhatsApp o el correo con el mensaje ya escrito. El sitio no guarda esos datos.
- **Papelitos para arrancar.** Cada uno copia el correo o el teléfono.
- **Un chat** que contesta con los datos del CV (Gemini, desde una función de Vercel).
- Español e inglés, tema claro y oscuro, y un botón para quitar los efectos. También respeta «reducir movimiento» del sistema.

Las decisiones de diseño están en [docs/diseno.md](docs/diseno.md).

## Con qué está hecho

| | |
|---|---|
| Interfaz | React 19, TypeScript, Vite 6 |
| Estilos | CSS propio, con variables en tres capas (`src/styles/tokens.css`) |
| Gráficos | WebGL2 sin librerías (`src/lib/ParticleField.ts` y `src/lib/HalftonePrint.ts`) |
| Movimiento | Motion, Lenis y View Transitions |
| Física | Matter.js, que se descarga recién al llegar a la sección |
| Tipografía | Archivo variable y Chivo Mono (solo en el ticket), de Omnibus-Type |

## Estructura

```
api/chat.ts          Función de Vercel que habla con Gemini
docs/diseno.md       Concepto, reglas y tipografía
src/
├── content/copy.ts  Todos los textos, en español y en inglés
├── features/        Una carpeta por sección: componentes, estilos y datos
├── lib/             WebGL, el reloj de animación y utilidades
├── ui/              Piezas compartidas: títulos, bordes de trama, botones
├── context/         Idioma y tema
└── styles/          Variables de diseño y estilos base
```

Para actualizar los datos: `features/Reos/services/reosData.ts`, `features/Experience/services/experienceData.ts`, `features/Projects/services/projectsData.ts`, `features/Stack/services/stackData.ts`, `features/Education/services/educationData.ts` y `features/Contact/services/contactData.ts`. El chat tiene su propia copia del CV en `api/chat.ts`.

## Correrlo en tu máquina

Hace falta Node.js 20 o más nuevo.

```bash
git clone https://github.com/GastonM12/Portafolio.git
cd Portafolio
npm install
npm run dev
```

El sitio funciona sin configurar nada. Para usar el chat en local, creá un archivo `.env` con `VITE_GEMINI_API_KEY`. En Vercel, la variable es `GEMINI_API_KEY`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Versión para publicar, en `dist/` |
| `npm run preview` | Muestra en local lo que generó `build` |

## Contacto

[gastonexequielmori@outlook.com](mailto:gastonexequielmori@outlook.com) · [LinkedIn](https://www.linkedin.com/in/gaston-mori-0a3719335/) · [GitHub](https://github.com/GastonM12)

Licencia MIT.
