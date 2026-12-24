import React, { useRef } from 'react';
import { clamp, reduced, useFrame } from '../lib/frame';

const ROWS = 12;

/**
 * El borde de una hoja impresa sobre otra: puntos que crecen hasta cerrar el
 * color. Va arriba de la sección o, con `bottom`, colgando de su final.
 */
export const Edge: React.FC<{ bottom?: boolean }> = ({ bottom }) => {
    const ref = useRef<HTMLDivElement>(null);
    useFrame(ref, () => {
        const el = ref.current;
        if (!el || reduced) return;
        const box = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const seen = bottom ? box.bottom / (vh * 0.9) : (vh * 1.05 - box.top) / (vh * 0.75);
        el.style.setProperty('--ink', clamp(seen).toFixed(3));
    });
    return (
        <div ref={ref} className={`edge ${bottom ? 'edge--bottom' : ''}`} aria-hidden="true">
            {Array.from({ length: ROWS }, (_, i) => (
                <i key={i} style={{ '--i': i, '--grow': (((i + 1) / ROWS) ** 1.3).toFixed(3) } as React.CSSProperties} />
            ))}
        </div>
    );
};
