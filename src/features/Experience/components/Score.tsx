import React, { useRef } from 'react';
import { useInView } from '../../../lib/frame';
import { Odometer } from '../../../ui/Odometer';

const STEPS = 44;
const dots = [0, 1, 2, 3].flatMap((ring) =>
    Array.from({ length: STEPS }, (_, i) => {
        const at = (i + (ring % 2) * 0.5) / (STEPS - 0.5);
        const angle = Math.PI * (0.8 + 1.4 * at);
        const r = 196 - ring * 17;
        return { x: 300 + Math.cos(angle) * r, y: 218 + Math.sin(angle) * r, at, size: 7.8 - ring * 1.1 };
    }),
);

/** El medidor de Lighthouse, impreso en puntos. */
export const Score: React.FC<{ label: string }> = ({ label }) => {
    const ref = useRef<HTMLDivElement>(null);
    const seen = useInView(ref);
    return (
        <div ref={ref} className={`score ${seen ? 'is-in' : ''}`} role="img" aria-label={label}>
            <svg viewBox="80 0 440 370" aria-hidden="true">
                {dots.map((d, i) => (
                    <circle
                        key={i}
                        cx={d.x.toFixed(1)}
                        cy={d.y.toFixed(1)}
                        r={d.size}
                        className={d.at < 0.92 ? 'score__dot' : 'score__rest'}
                        style={{ transitionDelay: `${Math.round(d.at * 1500)}ms` }}
                    />
                ))}
            </svg>
            <strong>
                <Odometer value="90" />+
            </strong>
        </div>
    );
};
