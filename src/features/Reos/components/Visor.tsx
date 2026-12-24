import React, { useEffect, useRef } from 'react';
import { clamp, lerp, reduced, smooth, useFrame } from '../../../lib/frame';
import { columns, ROWS } from '../services/dotFont';

/** Lo que tarda cada punto en crecer o apagarse, y cuánto espera por cada columna. */
const DOT = 170;
const STEP = 5;
const OFF = 0.17;
const ON = 0.44;

/** Cuánto se ve el nombre antes de pasar al dato. */
const HOLD = 1500;

/** El visor de una caja registradora: dice qué se está usando y después el dato. Los puntos crecen o se apagan de izquierda a derecha. */
export const Visor: React.FC<{ name: string; data: string }> = ({ name, data }) => {
    const canvas = useRef<HTMLCanvasElement>(null);
    const run = useRef({ from: [] as number[], to: columns(name), start: -1e4, dirty: true });

    useEffect(() => {
        const show = (text: string) => {
            const r = run.current;
            const next = columns(text);
            if (next.join() === r.to.join()) return;
            r.from = r.to;
            r.to = next;
            r.start = performance.now();
            r.dirty = true;
        };
        show(name);
        if (reduced) return;
        const timer = window.setTimeout(show, HOLD, data);
        return () => window.clearTimeout(timer);
    }, [name, data]);

    useEffect(() => {
        const el = canvas.current!;
        const ro = new ResizeObserver(() => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            el.width = Math.round(el.clientWidth * dpr);
            el.height = Math.round(el.clientHeight * dpr);
            run.current.dirty = true;
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    useFrame(canvas, (time) => {
        const r = run.current;
        const el = canvas.current!;
        if (!r.dirty || !el.height) return;
        const ctx = el.getContext('2d')!;
        const pitch = el.height / ROWS;
        const count = Math.floor(el.width / pitch);
        const style = getComputedStyle(el);
        const late = time - r.start;
        ctx.clearRect(0, 0, el.width, el.height);
        for (const lit of [false, true]) {
            ctx.fillStyle = style.getPropertyValue(lit ? '--visor-on' : '--visor-off');
            ctx.beginPath();
            for (let c = 0; c < count; c++) {
                const k = reduced ? 1 : smooth(0, 1, clamp((late - c * STEP) / DOT));
                for (let y = 0; y < ROWS; y++) {
                    const level = lerp((r.from[c] >> y) & 1, (r.to[c] >> y) & 1, k);
                    if (lit && !level) continue;
                    const radius = (lit ? lerp(OFF, ON, level) : OFF) * pitch;
                    const x = (c + 0.5) * pitch;
                    const cy = (y + 0.5) * pitch;
                    ctx.moveTo(x + radius, cy);
                    ctx.arc(x, cy, radius, 0, Math.PI * 2);
                }
            }
            ctx.fill();
        }
        r.dirty = !reduced && late < count * STEP + DOT;
    });

    return <canvas ref={canvas} className="visor" aria-hidden="true" />;
};
