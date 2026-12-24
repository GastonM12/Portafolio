import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { chase, clamp, lerp, pointer, reduced, scroll, useFrame } from '../../../lib/frame';
import { bearings, loadType, measure } from '../../../lib/type';

const MIN = 62;
const MID = 100;
const MAX = 125;
/** Lo que tarda la palabra en abrirse, en ms. */
const OPENING = 1200;

interface Props {
    text: string;
    /** Hacia dónde se corre la palabra al bajar: -1 izquierda, 1 derecha. */
    drift: 1 | -1;
    started: boolean;
    className: string;
    children?: React.ReactNode;
}

interface Fit {
    /** Avance de cada letra, en em, con el ancho mínimo, medio y máximo. */
    em: number[][];
    base: number;
    total: number;
    size: number;
    left: number;
    indent: number;
    centers: number[];
}

const advance = ([a, b, c]: number[], wide: number) =>
    wide < MID ? lerp(a, b, (wide - MIN) / (MID - MIN)) : lerp(b, c, (wide - MID) / (MAX - MID));

/**
 * Una palabra que siempre llena la línea, de margen a margen. Las letras cerca
 * del mouse se ensanchan y las demás se aprietan para compensar, como en una
 * caja de tipos.
 */
export const StretchWord: React.FC<Props> = ({ text, drift, started, className, children }) => {
    const ref = useRef<HTMLDivElement>(null);
    // Se vigila el afiche y no la palabra: ella se corre de costado y, fuera de la
    // pantalla, dejaría de dibujarse y no volvería.
    const sheet = useRef<Element | null>(null);
    const fit = useRef<Fit | null>(null);
    const state = useRef({ power: 0, open: reduced ? 1 : 0, last: [] as number[] });

    useLayoutEffect(() => {
        sheet.current = ref.current!.parentElement;
    }, []);

    useEffect(() => {
        const el = ref.current!;
        const layout = () => {
            const width = el.clientWidth;
            const base = window.innerWidth < 760 ? 72 : 113;
            const em = [...text].map((c) => [MIN, MID, MAX].map((w) => measure(c, w)));
            const total = em.reduce((sum, e) => sum + advance(e, base), 0);
            // El aire lateral de la primera y la última letra queda fuera del margen.
            const air = bearings(text, base);
            const size = width / (total - air.left - air.right);
            el.style.fontSize = `${size}px`;
            (el.children[0] as HTMLElement).style.marginLeft = `${-air.left}em`;
            fit.current = {
                em,
                base,
                total,
                size,
                left: el.offsetLeft,
                indent: -air.left * size,
                centers: em.map((_, i) => width * ((i + 0.5) / em.length)),
            };
            state.current.last = [];
            paint(performance.now());
        };
        const ro = new ResizeObserver(layout);
        ro.observe(el);
        let alive = true;
        loadType().then(() => alive && layout());
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [text]);

    const paint = (time: number, dt = 0) => {
        const el = ref.current;
        const f = fit.current;
        if (!el || !f) return;
        const s = state.current;
        const shift = reduced ? 0 : clamp(scroll.y / window.innerHeight) * drift * window.innerWidth * 0.34;
        el.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;

        const box = el.getBoundingClientRect();
        const dy = pointer.y - (box.top + box.height / 2);
        const near = pointer.inside && !reduced ? Math.exp(-((dy / (f.size * 0.75)) ** 2)) : 0;
        s.power = chase(s.power, near, 0.08, dt);
        if (started && s.open < 1) s.open = Math.min(1, s.open + dt / OPENING);
        const open = 1 - Math.pow(1 - s.open, 4);

        const want = f.em.map((_, i) => {
            const idle = reduced ? 0 : Math.sin(time * 0.0009 + i * 1.15) * 9;
            const dx = (pointer.x - f.left - shift - f.centers[i]) / (f.size * 0.62);
            const pull = 82 * Math.exp(-dx * dx) - 22;
            return f.base + lerp(idle, pull, s.power);
        });
        // Busca cuánto sumarle a todas para que juntas llenen exactamente la línea.
        const goal = lerp(f.em.reduce((sum, e) => sum + e[0], 0), f.total, open);
        let lo = -90;
        let hi = 90;
        for (let k = 0; k < 16; k++) {
            const mid = (lo + hi) / 2;
            const sum = f.em.reduce((acc, e, i) => acc + advance(e, clamp(want[i] + mid, MIN, MAX)), 0);
            if (sum > goal) hi = mid;
            else lo = mid;
        }
        let x = f.indent;
        f.em.forEach((e, i) => {
            const wide = clamp(want[i] + lo, MIN, MAX);
            const w = advance(e, wide) * f.size;
            f.centers[i] = x + w / 2;
            x += w;
            if (Math.abs((s.last[i] ?? 0) - wide) < 0.12) return;
            s.last[i] = wide;
            (el.children[i] as HTMLElement).style.fontStretch = `${wide.toFixed(2)}%`;
        });
    };

    useFrame(sheet, reduced ? () => {} : paint, [text, started]);

    return (
        <div ref={ref} className={`word ${className}`} aria-hidden="true">
            {[...text].map((c, i) => (
                <span key={i}>{c}</span>
            ))}
            {children}
        </div>
    );
};
