import React, { useEffect, useRef } from 'react';
import { clamp, reduced, scroll, useFrame } from '../../../lib/frame';

const ROADS = [
    'M70 90H300V210H530V330H190V210H70Z',
    'M300 90H530V210H300V330H70V210H190V90Z',
];
const DEPOTS = [
    [70, 90],
    [300, 210],
    [530, 330],
    [190, 330],
    [530, 90],
];
const TRUCKS = [
    { road: 0, start: 0, speed: 1 },
    { road: 1, start: 0.4, speed: 0.8 },
    { road: 0, start: 0.55, speed: 1.15 },
    { road: 1, start: 0.85, speed: 1.05 },
];

/** Camiones que recorren las rutas y dejan un remito en cada depósito. El scroll los acelera. */
export const Fleet: React.FC<{ label: string }> = ({ label }) => {
    const svg = useRef<SVGSVGElement>(null);
    const paths = useRef<SVGPathElement[]>([]);
    const trucks = useRef<SVGGElement[]>([]);
    const slips = useRef<SVGGElement[]>([]);
    const state = useRef(TRUCKS.map((t) => ({ at: t.start, near: -1 })));

    const place = (dt: number) => {
        state.current.forEach((s, i) => {
            const path = paths.current[TRUCKS[i].road];
            const long = path.getTotalLength();
            s.at = (s.at + (dt / 1000) * (0.055 * TRUCKS[i].speed + clamp(Math.abs(scroll.v) / 60) * 0.32)) % 1;
            const p = path.getPointAtLength(s.at * long);
            const q = path.getPointAtLength(((s.at + 0.006) % 1) * long);
            const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
            trucks.current[i].setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
            const near = DEPOTS.findIndex(([x, y]) => Math.hypot(p.x - x, p.y - y) < 16);
            if (near !== s.near && near >= 0) {
                slips.current[near].animate(
                    [
                        { transform: 'translateY(0) rotate(0deg) scale(0.4)', opacity: 1 },
                        { transform: 'translateY(-52px) rotate(-10deg) scale(1)', opacity: 1, offset: 0.4 },
                        { transform: 'translateY(-52px) rotate(6deg) scale(1)', opacity: 1, offset: 0.8 },
                        { transform: 'translateY(-78px) rotate(14deg) scale(1)', opacity: 0 },
                    ],
                    { duration: 1500, easing: 'cubic-bezier(.22,1,.36,1)' },
                );
            }
            s.near = near;
        });
    };

    useEffect(() => place(0), []);
    useFrame(svg, (_, dt) => {
        if (!reduced) place(dt);
    });

    return (
        <svg ref={svg} className="fleet" viewBox="0 0 600 420" role="img" aria-label={label}>
            {ROADS.map((d, i) => (
                <path key={i} className="fleet__road" d={d} />
            ))}
            {ROADS.map((d, i) => (
                <path key={i} ref={(el) => void (paths.current[i] = el!)} className="fleet__line" d={d} />
            ))}
            {DEPOTS.map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y})`}>
                    <path className="fleet__depot" d="M-26 26V-14L0 -32 26 -14V26Z" />
                    <path className="fleet__door" d="M-13 26V-2H13V26Z" />
                    <g ref={(el) => void (slips.current[i] = el!)} className="fleet__slip">
                        <path d="M-15 -20H15V20L10 16 5 20 0 16 -5 20 -10 16 -15 20Z" />
                        <path className="fleet__text" d="M-9 -11H9M-9 -4H4M-9 3H9" />
                    </g>
                </g>
            ))}
            {TRUCKS.map((t, i) => (
                <g key={i} ref={(el) => void (trucks.current[i] = el!)}>
                    <path className={t.road ? 'fleet__box' : 'fleet__box fleet__box--alt'} d="M-26 -11H8V11H-26Z" />
                    <path className="fleet__cab" d="M10 -10H20L26 -5V5L20 10H10Z" />
                </g>
            ))}
        </svg>
    );
};
