import React, { useEffect, useRef, useState } from 'react';
import { reduced, useOnScreen } from '../../../lib/frame';

/** Los mismos seis bloques en tres pantallas. [x, y, ancho, alto] en porcentaje del marco. */
const layouts = [
    {
        frame: 100,
        blocks: [
            [0, 0, 100, 13],
            [0, 17, 62, 45],
            [66, 17, 34, 45],
            [0, 66, 31, 34],
            [34.5, 66, 31, 34],
            [69, 66, 31, 34],
        ],
    },
    {
        frame: 66,
        blocks: [
            [0, 0, 100, 11],
            [0, 14, 100, 36],
            [0, 53, 48, 22],
            [52, 53, 48, 22],
            [0, 78, 48, 22],
            [52, 78, 48, 22],
        ],
    },
    {
        frame: 32,
        blocks: [
            [0, 0, 100, 9],
            [0, 12, 100, 26],
            [0, 41, 100, 14],
            [0, 58, 100, 12],
            [0, 73, 100, 12],
            [0, 88, 100, 12],
        ],
    },
];

export const Blocks: React.FC<{ label: string }> = ({ label }) => {
    const ref = useRef<HTMLDivElement>(null);
    const on = useOnScreen(ref);
    const [i, setI] = useState(0);
    useEffect(() => {
        if (!on || reduced) return;
        const timer = window.setInterval(() => setI((n) => (n + 1) % layouts.length), 1900);
        return () => window.clearInterval(timer);
    }, [on]);
    const { frame, blocks } = layouts[i];
    return (
        <div ref={ref} className="blocks" role="img" aria-label={label}>
            <div className="blocks__frame" style={{ width: `${frame}%` }}>
                {blocks.map(([x, y, w, h], k) => (
                    <i key={k} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, transitionDelay: `${k * 45}ms` }} />
                ))}
            </div>
        </div>
    );
};
