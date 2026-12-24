# Señales de "web hecha por IA" → qué hacer en su lugar

| Señal genérica | Alternativa con carácter |
|---|---|
| Degradado violeta→azul, glow, blobs difusos de fondo | Paleta sacada del rubro/material real (ej: rojo carne, crema papel, negro carbón). Color plano + textura (grano, papel, tiza). |
| Fuente Inter/Poppins/Geist para todo | Display con personalidad (serif editorial, condensada pesada, grotesca rara, manuscrita puntual) + sans neutra solo para texto corrido. |
| Todo centrado, hero = título + subtítulo + 2 botones | Composición asimétrica, título gigante que rompe la grilla o se superpone a la foto, texto alineado a un costado. |
| Fila de 3 tarjetas con ícono + título + párrafo | Lista editorial numerada, bento con tamaños desiguales, tabla tipo "pizarra de precios", carrusel de producto real. |
| Íconos lineales genéricos (Lucide) como decoración | Fotos reales, ilustración propia, sellos/etiquetas, o nada. |
| `rounded-2xl` + `shadow-lg` en todo | Decidir UN lenguaje: esquinas rectas + bordes de 1–2px, o pill grandes, o recortes con forma. Sombras duras (offset) o ninguna. |
| Copy: "Potenciá tu…", "Llevá tu X al siguiente nivel", "Soluciones innovadoras" | Copy concreto, con voz local y datos reales ("Cortamos al momento. Martes a sábado de 8 a 20."). |
| Fade-up en cada elemento al hacer scroll | Pocas animaciones con intención: un hero memorable, una transición clave, microinteracciones en lo clickeable. |
| Glassmorphism / bordes con gradiente animado | Solo si el concepto lo pide. |
| Stock photos de gente sonriendo / ilustraciones 3D genéricas | Fotos del lugar/producto real, aunque sean simples; tratarlas (duotono, recorte, grano) para unificar. |
| Testimonios con avatar circular + 5 estrellas en grilla | Citas grandes tipográficas, reseñas reales de Google con fecha, o fotos de clientes. |
| Footer con 4 columnas de links | Footer como cierre de marca: dirección grande, horario, mapa ilustrado, CTA final. |
| Dark mode negro + acento neón por defecto | Elegir modo según la marca; si es oscuro, que sea "carbón/brasa", no "cyberpunk SaaS". |

## Checklist rápida (todas deben ser "sí")
- [ ] Hay un concepto escrito en una frase y el diseño lo refleja.
- [ ] La tipografía display no es una default de Tailwind/shadcn.
- [ ] La paleta no tiene violeta/azul eléctrico salvo que el rubro lo pida.
- [ ] Al menos una sección rompe la grilla centrada.
- [ ] No hay fila de 3 tarjetas con íconos.
- [ ] Radios y sombras están decididos a propósito (tokens), no por default.
- [ ] El copy tiene datos concretos y voz propia.
- [ ] Máximo 1–2 "efectos wow"; el resto del movimiento es sutil.
- [ ] Respeta `prefers-reduced-motion`.
- [ ] Tapando el logo, se reconoce el rubro.
