# Instalar dependencias de animación

Regla: **antes de escribir código de animación, instalar lo que haga falta.** No asumir que algo está instalado, no importar paquetes que no están en `package.json`, y no dejarle la instalación al usuario.

## 1. Detectar el proyecto (siempre primero)
1. Leer `package.json`: framework (React / Next / Vite / Astro / Vue / HTML plano) y qué librerías de animación ya hay.
2. Detectar el gestor por el lockfile y usar SIEMPRE ese:
   - `pnpm-lock.yaml` → `pnpm add`
   - `yarn.lock` → `yarn add`
   - `bun.lockb` / `bun.lock` → `bun add`
   - `package-lock.json` o ninguno → `npm install`
3. Si ya existe una librería que cubre el efecto (ej. `framer-motion` o `gsap`), **reutilizarla** en vez de sumar otra.
4. ¿Tailwind? ¿shadcn (`components.json`)? Eso define cómo se instalan los componentes de librerías (punto 3).
5. Sin `package.json` (HTML plano): usar CDN con versión exacta (`https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js`) en vez de npm.

## 2. Qué paquete instalar según el efecto
Los códigos son los de `catalogo-patrones.md`.

| Código / necesidad | Paquete(s) | Notas |
|---|---|---|
| [M] Motion (React) | `motion` | Importar de `motion/react`. Si el proyecto ya usa `framer-motion`, seguir con ese (misma API). |
| [G] GSAP | `gsap` + `@gsap/react` (si es React) | Todos los plugins (ScrollTrigger, SplitText, Flip, DrawSVG, MorphSVG, Draggable, Inertia, ScrollSmoother) vienen gratis dentro de `gsap`. Registrar: `gsap.registerPlugin(ScrollTrigger, ...)`. En React usar `useGSAP()`. |
| Scroll suave | `lenis` | Integrar con ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`). |
| [3D] Three.js en React | `three` `@react-three/fiber` `@react-three/drei` (+ `@types/three` si es TS) | Versión de fiber compatible con la de React (R3F v9 ↔ React 19; v8 ↔ React 18). |
| [3D] Three.js vanilla | `three` | |
| Post-procesado / shaders | `@react-three/postprocessing` o `postprocessing` | Solo si el efecto lo pide. |
| [física] gravedad, colisiones | `matter-js` (+ `@types/matter-js`) | CITRUS, PLAYFORM, falling-text. |
| Física 3D | `@react-three/rapier` | |
| Shaders 2D / WebGL liviano | `ogl` | Varios fondos de React Bits lo usan. |
| Partir texto sin GSAP | `split-type` | Si no se usa GSAP SplitText. |
| [SVG] morph sin GSAP | `flubber` | Opcional. |
| Lottie | `lottie-react` o `@lottiefiles/dotlottie-react` | Solo con animaciones Lottie propias. |
| Utilidades de clases (shadcn) | `clsx` `tailwind-merge` | Muchos componentes de librerías importan `cn()` de `@/lib/utils`. |

No instalar 3D, física o shaders "por si acaso": pesan. Solo si el patrón elegido lo necesita.

## 3. Componentes de librerías (React Bits, Magic UI, Aceternity)
Los componentes se copian al proyecto (no son un paquete npm). Siempre:
1. Abrir la página del componente y leer la pestaña **Installation / CLI**: ahí está el comando exacto y las dependencias. No inventar URLs de registro.
2. Si el proyecto tiene shadcn (`components.json`), usar su CLI con la URL que da la página, por ejemplo:
   - Magic UI: `npx shadcn@latest add "https://magicui.design/r/<slug>"`
   - Aceternity: `npx shadcn@latest add "https://ui.aceternity.com/registry/<slug>.json"`
   - React Bits: comando shadcn o jsrepo que figure en la página (elegir la variante TS/JS + Tailwind/CSS que coincida con el proyecto).
3. Si no hay shadcn: copiar el código manualmente e instalar a mano las dependencias que lista la página (suelen ser `motion`, `gsap`, `ogl`, `three`, `clsx`, `tailwind-merge`).
4. Después de agregarlo, **adaptarlo** (colores, fuentes, timing) según `anti-ia.md`.

## 4. Verificar después de instalar
1. Confirmar que el paquete quedó en `package.json` y el lockfile se actualizó.
2. Correr el build o el type-check del proyecto (`npm run build` / `tsc --noEmit`) y arreglar errores de import/tipos.
3. Levantar el dev server con las herramientas de preview y comprobar en el navegador: sin errores de consola, la animación se ve, y funciona con `prefers-reduced-motion`.
4. En Next.js App Router: los componentes animados con hooks llevan `"use client"`.
5. Contarle al usuario qué se instaló y por qué (una línea por paquete).

## 5. Higiene
- No mezclar dos librerías para lo mismo (Motion y GSAP pueden convivir, pero cada efecto con una sola).
- Importar solo lo necesario (`import { ScrollTrigger } from "gsap/ScrollTrigger"`), y en Next cargar lo 3D con `dynamic(() => import(...), { ssr: false })`.
- Si se deja de usar un efecto, desinstalar su paquete.
