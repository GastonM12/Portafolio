# Movimiento: principios y cómo elegir

Catálogos completos:
- `catalogo-patrones.md` — unos 150 patrones con nombre (thepromptsfactory + Codrops/GSAP), por categoría: texto, hero, producto, galerías, portfolio, transiciones, nav/botones.
- `catalogo-librerias.md` — unos 400 componentes de React Bits, Magic UI y Aceternity, por tipo, con ⚠ en los que delatan "web de IA".

## Principios
1. **Una animación protagonista por página** (normalmente el hero o la transición entre secciones). El resto: sutil.
2. Easing con carácter: evitar `ease-in-out` lineal. Springs (`stiffness` 120–300, `damping` 15–30) o curvas tipo `[0.22, 1, 0.36, 1]`.
3. Duraciones: micro 120–200 ms, entradas 400–700 ms, transiciones de página 600–1000 ms.
4. Animar `transform` y `opacity` (no `width/height/top`).
5. `prefers-reduced-motion`: reemplazar por fade simple o nada.
6. El movimiento cuenta algo del concepto (ej: carnicería → corte, filo, humo, papel que se envuelve, pizarra de precios).
7. 3D/shaders solo si el proyecto lo soporta (rendimiento en móvil) y el concepto lo justifica.

## Cómo elegir (receta)
1. Releer el concepto del brief.
2. Elegir **1 protagonista** del catálogo de patrones (categoría Hero o Transiciones) que exprese el concepto.
3. Elegir **2–3 de apoyo** (texto, galería o producto).
4. Elegir **microinteracciones** (hover de botones, links, cards) coherentes entre sí: mismo easing y duración.
5. Si se toma un componente de librería, evitar los ⚠ o transformarlos hasta que no se reconozcan.
6. Preferir lo que ya existe en el stack (Motion si es React; GSAP si ya está instalado).

## Ejemplo: carnicería de barrio
- Protagonista: **MARGIN — Mesh curl** (la página se despega como papel de envolver) o **AFTER HOURS — Volumetric light** (humo de parrilla).
- Apoyo: **split-flap-text** para precios del día, **AFTERIMAGE — Packed shelf** o **STRATA** para mostrar cortes, **BLOOM** para fotos del local.
- Micro: **PULL — Magnetic fill** en el CTA "Pedir por WhatsApp", **WEEKENDER — Rolling titles** en el menú.
