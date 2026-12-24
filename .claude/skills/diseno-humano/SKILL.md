---
name: diseno-humano
description: Flujo para diseñar webs que NO parezcan generadas por IA. Úsala siempre que se diseñe, rediseñe o "mejore visualmente" una web, landing, sección, hero o componente; cuando el usuario pida animaciones, templates, inspiración o "que se vea profesional/único"; o cuando diga que algo "parece hecho por IA" o "genérico". Orquesta las skills ui-ux-pro-max, design-system, motion y ui-styling, e investiga referencias reales con el navegador antes de escribir código.
---

# Diseño humano (anti look "IA")

Objetivo: cada web debe tener una **idea visual propia** y ser imposible de confundir con la de otra marca. La IA tiende al promedio; este flujo empuja hacia lo específico.

## Flujo obligatorio (en orden)

### 1. Brief de personalidad (antes de tocar código)
Escribe en 5 líneas:
- **Qué es y para quién** (ej: carnicería de barrio, clientes que compran para el asado del finde).
- **3 adjetivos de marca** que NO sean "moderno, limpio, profesional" (ej: "brasa, oficio, barrio").
- **Un material/objeto del mundo real** que inspire la estética (papel de envolver, pizarra de tiza, cuchillo, ticket de balanza, cartel pintado a mano, azulejo).
- **Concepto en una frase** (ej: "La web es la pizarra de precios del mostrador").
- **Qué NO queremos** parecer.

Si falta información, pregúntala al usuario antes de seguir.

### 2. Investigación de referencias reales (navegador)
Abre 2–4 fuentes de `references/fuentes.md` con el navegador integrado, filtrando por el rubro (ej: Framer → Food/Restaurants; Land-book → Landing/Ecommerce; Godly/Recent → Web). Para cada referencia útil anota:
- Tipografía (familia/estilo, tamaño del display, tracking).
- Paleta (2–3 colores dominantes + acento).
- Layout (grilla, asimetrías, cómo rompe la caja).
- Movimiento (qué se anima, cuándo, con qué sensación).
- **El detalle que la hace memorable.**

Toma ideas y patrones, nunca copies una web entera (layout exacto, textos, imágenes, marca).
Entrega al usuario un resumen corto de 3 direcciones posibles y deja que elija una (o elige la más fuerte y explica por qué).

### 3. Sistema visual (usar skills)
- `ui-ux-pro-max` → buscar estilo, paleta del rubro, font pairing y guías UX. Elegir lo menos obvio que siga siendo legible.
- `design-system` → tokens en 3 capas (primitivo → semántico → componente) como CSS variables.
- Revisar contra `references/anti-ia.md` ANTES de implementar.

### 4. Implementación
- **Primero, instalar las dependencias** siguiendo `references/dependencias.md`: detectar el gestor de paquetes por el lockfile, reutilizar lo que ya está, instalar solo lo que piden los efectos elegidos (motion, gsap, lenis, three…), agregar componentes de librerías con el comando de su página y verificar con build + navegador. No escribir imports de paquetes que no estén instalados.
- `ui-styling` para componentes (shadcn/Tailwind), pero **personalizar siempre** radios, sombras, bordes y fuentes: nunca dejar los defaults.
- `motion` (o GSAP si el proyecto ya lo usa) para animación, siguiendo `references/movimiento.md`.
- Componentes de librerías animadas (Aceternity, Magic UI, React Bits…) solo como punto de partida: adaptarlos a la paleta y al concepto; si el efecto no apoya el concepto, no va.

### 5. Chequeo final ("test del logo tapado")
Responde honestamente:
1. Si tapo el logo y los textos, ¿se reconoce de qué rubro/marca es? Si podría ser cualquier SaaS → rediseñar.
2. ¿Hay al menos **un momento memorable** (hero, transición, detalle) que alguien recordaría?
3. ¿Pasa la checklist de `references/anti-ia.md`?
4. ¿Funciona en móvil, con `prefers-reduced-motion` y con buen contraste?
5. Verificar en el navegador (screenshot desktop + móvil) antes de dar por terminado.

## Archivos de referencia
- `references/fuentes.md` — galerías, librerías de componentes, recursos de motion y prompts.
- `references/anti-ia.md` — señales de "web generada por IA" y qué hacer en su lugar.
- `references/movimiento.md` — principios de animación y receta para elegir.
- `references/catalogo-patrones.md` — unos 150 patrones de movimiento con nombre, por categoría y con para qué sirve cada uno.
- `references/catalogo-librerias.md` — unos 400 componentes de React Bits / Magic UI / Aceternity, por tipo, marcando los que delatan "web de IA".
- `references/dependencias.md` — qué paquete instalar para cada tipo de efecto, cómo instalarlo según el proyecto y cómo verificarlo.
- `references/motionsites.md` — conceptos aprovechables de motionsites.ai (objetos reales como interfaz) y qué evitar de ahí.
- `references/patrones-observados.md` — patrones concretos vistos en las galerías (actualizar cuando se investigue algo nuevo).
