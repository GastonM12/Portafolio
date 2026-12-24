import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

/** Lo decide index.html: preferencia del sistema, o el botón del pie si se usó. */
export const reduced = document.documentElement.dataset.motion === 'off';
export const coarse = window.matchMedia('(pointer: coarse)').matches;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Acerca `a` hacia `b`. `k` es lo que avanza en 1/60 s, y tarda lo mismo en una pantalla de 60 Hz que en una de 120. */
export const chase = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.pow(1 - k, dt / 16.67));
export const smooth = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
};

/** Color de un token CSS (#rrggbb) en componentes de 0 a 1, para WebGL. */
export const tokenRGB = (name: string): [number, number, number] => {
    const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
};

/* ---------- Un solo requestAnimationFrame para todo el sitio ---------- */

type Frame = (time: number, dt: number) => void;
const subs = new Set<Frame>();
let running = false;
let last = 0;

const tick = (now: number) => {
    const dt = clamp(now - last, 0, 50);
    last = now;
    subs.forEach((fn) => fn(now, dt));
    if (subs.size) requestAnimationFrame(tick);
    else running = false;
};

export const onFrame = (fn: Frame) => {
    subs.add(fn);
    if (!running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(tick);
    }
    return () => {
        subs.delete(fn);
    };
};

/* ---------- Puntero y scroll compartidos ---------- */

export const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, inside: false, speed: 0 };
export const scroll = { y: 0, v: 0 };
let lenis: Lenis | null = null;

export const startMotion = () => {
    let px = 0;
    let py = 0;
    const move = (e: PointerEvent) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.inside = true;
    };
    const leave = () => {
        pointer.inside = false;
    };
    // En táctil el "puntero" desaparece al levantar el dedo.
    const up = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') pointer.inside = false;
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', move, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    window.addEventListener('pointercancel', up, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);

    if (!reduced) lenis = new Lenis({ lerp: 0.11 });
    scroll.y = window.scrollY;

    const stop = onFrame((t, dt) => {
        lenis?.raf(t);
        const y = window.scrollY;
        const k = dt ? 16.67 / dt : 1;
        scroll.v = chase(scroll.v, (y - scroll.y) * k, 0.18, dt);
        if (Math.abs(scroll.v) < 0.01) scroll.v = 0;
        scroll.y = y;
        if (pointer.inside) {
            pointer.nx = chase(pointer.nx, (pointer.x / window.innerWidth) * 2 - 1, 0.07, dt);
            pointer.ny = chase(pointer.ny, (pointer.y / window.innerHeight) * 2 - 1, 0.07, dt);
            pointer.speed = chase(pointer.speed, Math.hypot(pointer.x - px, pointer.y - py) * k, 0.15, dt);
        } else {
            pointer.nx = chase(pointer.nx, 0, 0.04, dt);
            pointer.ny = chase(pointer.ny, 0, 0.04, dt);
            pointer.speed = chase(pointer.speed, 0, 0.1, dt);
        }
        px = pointer.x;
        py = pointer.y;
    });

    return () => {
        stop();
        lenis?.destroy();
        lenis = null;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerdown', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        document.documentElement.removeEventListener('pointerleave', leave);
    };
};

export const scrollTo = (target: string | number, immediate = false) => {
    if (lenis) {
        lenis.scrollTo(target, { immediate, duration: 1.3, easing: (t) => 1 - Math.pow(1 - t, 4) });
        return;
    }
    const y =
        typeof target === 'number'
            ? target
            : (document.querySelector(target)?.getBoundingClientRect().top ?? 0) + window.scrollY;
    window.scrollTo(0, y);
};

export const lockScroll = (locked: boolean) => {
    if (locked) lenis?.stop();
    else lenis?.start();
    document.documentElement.classList.toggle('locked', locked);
};

/* ---------- Hooks ---------- */

/** Ejecuta `fn` en cada frame, solo mientras `ref` está cerca de la pantalla. */
export const useFrame = (ref: React.RefObject<Element | null>, fn: Frame, deps: unknown[] = []) => {
    const cb = useRef(fn);
    useLayoutEffect(() => {
        cb.current = fn;
    });
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        let stop: (() => void) | null = null;
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting && !stop) stop = onFrame((t, dt) => cb.current(t, dt));
                else if (!e.isIntersecting && stop) {
                    stop();
                    stop = null;
                }
            },
            { rootMargin: '10% 0px' },
        );
        io.observe(el);
        return () => {
            io.disconnect();
            stop?.();
        };
    }, deps);
};

/** `true` desde que el elemento entra en pantalla por primera vez. */
export const useInView = (ref: React.RefObject<Element | null>, margin = '0px 0px -12% 0px') => {
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        if (!ref.current || seen) return;
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    setSeen(true);
                    io.disconnect();
                }
            },
            { rootMargin: margin },
        );
        io.observe(ref.current);
        return () => io.disconnect();
    }, [seen]);
    return seen;
};

/** `true` mientras el elemento está en pantalla. */
export const useOnScreen = (ref: React.RefObject<Element | null>) => {
    const [on, setOn] = useState(false);
    useEffect(() => {
        const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
        io.observe(ref.current!);
        return () => io.disconnect();
    }, []);
    return on;
};
