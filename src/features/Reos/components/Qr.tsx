import React from 'react';

/** El QR de https://reos.ar: 25 filas de 25 módulos, cada fila en base 36. */
const rows =
    'ju45b a7ewx eiwkd ek7kt ekf31 a63wh jvfy7 1q80 7dmfu 46m2m ejgw9 gdhsf 1hlxd gd2qa hricf ayylp cnx86 26fq juvdd a7lle ekq9e el8ld ejbxb a6ubb ju03t'
        .split(' ')
        .map((row) => parseInt(row, 36));
const SIDE = rows.length;
/** Los puntos se tocan apenas. Con menos radio algunos lectores no lo leen. */
const R = 0.54;

/** Los tres ojos van enteros: es lo que busca la cámara. El resto son puntos. */
const eyes = [
    [0, 0],
    [SIDE - 7, 0],
    [0, SIDE - 7],
];
const inEye = (x: number, y: number) => eyes.some(([ex, ey]) => x >= ex && x < ex + 7 && y >= ey && y < ey + 7);

const dots = rows
    .flatMap((row, y) =>
        Array.from({ length: SIDE }, (_, x) =>
            (row >> (SIDE - 1 - x)) & 1 && !inEye(x, y) ? `M${x + 0.5 - R} ${y + 0.5}a${R} ${R} 0 1 0 ${R * 2} 0a${R} ${R} 0 1 0 ${-R * 2} 0` : '',
        ),
    )
    .join('');
const frames = eyes.map(([x, y]) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`).join('');

export const Qr: React.FC = () => (
    <svg viewBox={`0 0 ${SIDE} ${SIDE}`} aria-hidden="true">
        <path fill="currentColor" d={frames + dots} />
    </svg>
);
