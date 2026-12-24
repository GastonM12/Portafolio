import React, { useId, useRef } from 'react';
import { useOnScreen } from '../../../lib/frame';

const Bar: React.FC<{ kind: 'before' | 'after'; label: string; y: number }> = ({ kind, label, y }) => {
    const id = useId();
    const width = kind === 'before' ? 600 : 360;
    return (
        <g transform={`translate(0 ${y})`} className={`latency__${kind}`}>
            <text y="30">{label}</text>
            <pattern id={`${id}-dot`} width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="9.4" fill="currentColor" />
            </pattern>
            <clipPath id={id}>
                <rect className="latency__run" width={width} height="96" y="48" />
            </clipPath>
            <rect width={width} height="96" y="48" fill={`url(#${id}-dot)`} className="latency__rest" />
            <rect width={width} height="96" y="48" fill={`url(#${id}-dot)`} clipPath={`url(#${id})`} />
        </g>
    );
};

/** La misma consulta, antes y después: la segunda termina en el 60% del tiempo. */
export const Latency: React.FC<{ label: string; before: string; after: string }> = ({ label, before, after }) => {
    const ref = useRef<SVGSVGElement>(null);
    const on = useOnScreen(ref);
    return (
        <svg ref={ref} className={`latency ${on ? 'is-running' : ''}`} viewBox="0 0 600 360" role="img" aria-label={label}>
            <Bar kind="before" label={before} y={0} />
            <Bar kind="after" label={after} y={192} />
        </svg>
    );
};
