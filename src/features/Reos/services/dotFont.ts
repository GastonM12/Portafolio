/** Letra de 5 × 7 puntos, la de los visores de caja: el signo y sus cinco columnas en hexadecimal, con el bit bajo arriba. */
const FONT =
    '03E5149453E 100427F4000 24261514946 32141454B31 41814127F10 52745454539 63C4A494930 70171090503 ' +
    '83649494936 9064949291E A7E1111117E B7F49494936 C3E41414122 D7F4141221C E7F49494941 F7F09090901 ' +
    'G3E4149497A H7F0808087F I00417F4100 J2040413F01 K7F08142241 L7F40404040 M7F020C027F N7F0408107F ' +
    'O3E4141413E P7F09090906 Q3E4151215E R7F09192946 S4649494931 T01017F0101 U3F4040403F V1F2040201F ' +
    'W3F4038403F X6314081463 Y0708700807 Z6151494543 $242A7F2A12 .0060600000 ,0050300000';

const glyphs = new Map(FONT.split(' ').map((g) => [g[0], [1, 3, 5, 7, 9].map((i) => parseInt(g.slice(i, i + 2), 16))]));

export const ROWS = 7;

/** Columnas de un texto, con una vacía entre signo y signo. Lo que no está en la letra queda en blanco. */
export const columns = (text: string) => [...text].flatMap((c) => [...(glyphs.get(c) ?? [0, 0, 0]), 0]);
