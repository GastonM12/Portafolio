import React from 'react';
import photo from '../../../assets/gaston.webp';
import { Chip } from '../services/profileData';

const drawings: Record<Exclude<Chip, 'photo'>, React.ReactNode> = {
    truck: (
        <svg viewBox="0 0 150 80">
            <path className="v-road" d="M-20 68H200" />
            <g className="v-truck">
                <path d="M22 22h58v36H22zM84 32h20l12 14v12H84z" />
                <path className="v-hole" d="M90 37h11l7 9H90z" />
                <circle cx="40" cy="60" r="8" />
                <circle cx="98" cy="60" r="8" />
                <circle className="v-hole" cx="40" cy="60" r="3" />
                <circle className="v-hole" cx="98" cy="60" r="3" />
            </g>
        </svg>
    ),
    invoice: (
        <svg viewBox="0 0 150 80">
            <g className="v-ticket">
                <path className="v-paper" d="M42 -96h66V82l-8.25-8-8.25 8-8.25-8-8.25 8-8.25-8-8.25 8-8.25-8L42 82z" />
                <path className="v-lines" d="M52 -80h34M52 -66h46M52 -52h22M52 -38h40M52 -24h46M52 -10h30M52 4h46M52 18h24M52 32h40" />
                <path className="v-total" d="M52 50h22M84 50h14" />
            </g>
            <path d="M30 0h90v12H30z" />
        </svg>
    ),
    stock: (
        <svg viewBox="0 0 150 80">
            {[
                [22, 44],
                [60, 44],
                [98, 44],
                [41, 10],
                [79, 10],
            ].map(([x, y], i) => (
                <g key={i} className="v-box" style={{ animationDelay: `${i * 0.28}s` }}>
                    <path d={`M${x} ${y}h30v30h-30z`} />
                    <path className="v-hole" d={`M${x + 11} ${y}h8v11h-8z`} />
                </g>
            ))}
            <path d="M8 76h134v4H8z" />
        </svg>
    ),
    tax: (
        <span className="v-tax">
            <span>
                {['10,5', '27', '21', '10,5'].map((n, i) => (
                    <b key={i}>{n}</b>
                ))}
            </span>
            %
        </span>
    ),
};

/** Miniatura que se mueve adentro del texto, del alto de una línea. */
export const Vignette: React.FC<{ kind: Chip }> = ({ kind }) => (
    <span className={`vignette vignette--${kind}`} aria-hidden="true">
        {kind === 'photo' ? <img src={photo} alt="" width="360" height="360" /> : drawings[kind]}
    </span>
);
