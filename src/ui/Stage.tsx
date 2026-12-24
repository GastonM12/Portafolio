import React, { useEffect, useRef, useState } from 'react';
import { chase, clamp, pointer, reduced, useFrame } from '../lib/frame';
import { HalftonePrint } from '../lib/HalftonePrint';

const TIME = 720;
const LOUPE = 104;

interface Props {
    /** `focus`: qué parte del ancho importa al recortar la captura. 0 izquierda, 1 derecha. */
    plates: { image: string; focus?: number }[];
    active: number;
    /** Altura (0 a 1) del renglón elegido, de donde nacen los puntos. */
    originY: React.RefObject<number>;
    alt: string;
}

/** La prensa: cambia de captura con trama y muestra un cuentahílos bajo el mouse. */
export const Stage: React.FC<Props> = ({ plates, active, originY, alt }) => {
    const host = useRef<HTMLDivElement>(null);
    const print = useRef<HalftonePrint | null>(null);
    const run = useRef({ from: active, to: active, start: 0, loupe: 0, x: 0, y: 0, dirty: true });
    const [live, setLive] = useState(false);

    useEffect(() => {
        // Las capturas se bajan recién cuando la sección está por aparecer.
        let ro: ResizeObserver | undefined;
        const canvas = document.createElement('canvas');
        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                io.disconnect();
                host.current!.append(canvas);
                try {
                    print.current = new HalftonePrint(
                        canvas,
                        plates.map((p) => p.image),
                        (i) => {
                            run.current.dirty = true;
                            if (i === run.current.to) setLive(true);
                        },
                        plates.map((p) => p.focus),
                    );
                } catch {
                    canvas.remove();
                    return;
                }
                ro = new ResizeObserver(() => {
                    print.current?.resize();
                    run.current.dirty = true;
                });
                ro.observe(canvas);
            },
            { rootMargin: '80% 0px' },
        );
        io.observe(host.current!);
        return () => {
            io.disconnect();
            ro?.disconnect();
            print.current?.destroy();
            print.current = null;
            canvas.remove();
        };
    }, []);

    useEffect(() => {
        const r = run.current;
        if (r.to === active) return;
        const t = clamp((performance.now() - r.start) / TIME);
        r.from = t > 0.5 ? r.to : r.from;
        r.to = active;
        r.start = performance.now();
        r.dirty = true;
    }, [active]);

    useFrame(host, (time, dt) => {
        const p = print.current;
        if (!p) return;
        const r = run.current;
        const box = host.current!.getBoundingClientRect();
        const x = (pointer.x - box.left) / box.width;
        const y = (pointer.y - box.top) / box.height;
        const over = pointer.inside && x > 0 && x < 1 && y > 0 && y < 1;
        if (over) {
            const k = r.loupe < 2 ? 1 : 0.3;
            r.x = chase(r.x, x, k, dt);
            r.y = chase(r.y, y, k, dt);
        }
        r.loupe = chase(r.loupe, over ? LOUPE : 0, reduced ? 1 : 0.16, dt);
        const t = reduced || !p.has(r.to) ? (p.has(r.to) ? 1 : 0) : clamp((time - r.start) / TIME);
        // Quieto y sin mouse no hay nada que redibujar.
        if (!r.dirty && t === 1 && r.loupe < 0.5) return;
        p.draw({
            from: r.from,
            to: r.to,
            t,
            origin: { x: -0.08, y: originY.current ?? 0.5 },
            loupe: { x: r.x, y: r.y, r: r.loupe },
            top: true,
        });
        if (t === 1) {
            r.from = r.to;
            if (r.loupe < 0.5) r.dirty = false;
        }
    });

    return (
        <div ref={host} className={`stage ${live ? 'is-live' : ''}`}>
            <img
                src={plates[active].image}
                alt={alt}
                style={{ objectPosition: `${(plates[active].focus ?? 0.5) * 100}% 0` }}
                loading="lazy"
                decoding="async"
            />
        </div>
    );
};
