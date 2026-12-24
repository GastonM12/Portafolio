/** Medidas de la letra variable, iguales en todos los navegadores. */

const FAMILY = '"Archivo Variable"';
const NAMES: [number, CanvasFontStretch][] = [
    [62.5, 'extra-condensed'],
    [75, 'condensed'],
    [87.5, 'semi-condensed'],
    [100, 'normal'],
    [112.5, 'semi-expanded'],
    [125, 'expanded'],
];

/** El ancho con nombre más cercano: es lo que entiende un canvas. */
const nearest = (stretch: number) => NAMES.reduce((a, b) => (Math.abs(b[0] - stretch) < Math.abs(a[0] - stretch) ? b : a));

let box: HTMLElement | null = null;

/** Un lugar escondido de la página para medir. Mide cero y recorta: un texto
    largo a ese cuerpo le ensancharía la página al teléfono. */
export const backstage = () => {
    if (!box) {
        box = document.createElement('div');
        box.setAttribute('aria-hidden', 'true');
        box.style.cssText = 'position:absolute;top:0;left:0;width:0;height:0;overflow:hidden;visibility:hidden;contain:strict';
        document.body.append(box);
    }
    return box;
};

/**
 * Pone la letra del sitio en un canvas con el ancho pedido. Chrome y Firefox lo
 * toman de `fontStretch`. Safari no lo tiene y lo lee del estilo del propio
 * canvas, siempre que esté puesto en la página (ver `backstage`).
 */
export const setType = (ctx: CanvasRenderingContext2D, px: number, stretch: number, weight = 900) => {
    ctx.canvas.style.fontVariationSettings = `"wdth" ${stretch}`;
    ctx.font = '1px serif'; // Safari no la vuelve a leer si el texto no cambió
    ctx.font = `${weight} ${px}px ${FAMILY}, sans-serif`;
    ctx.fontStretch = nearest(stretch)[1]; // después de font, que lo reinicia
};

/** Se anota acá porque `document.fonts.check` dice que sí en Safari antes de tiempo. */
let ready = false;

export const loadType = async (weight = 900) => {
    await document.fonts.load(`${weight} 100px ${FAMILY}`);
    ready = true;
};

let probe: HTMLSpanElement | null = null;
/** Cuerpo de la prueba, en px. Grande, porque algunos navegadores redondean el ancho de cada letra a píxeles enteros. */
const PROOF = 1000;

/** Ancho de un texto, en em, para un ancho de letra dado. */
export const measure = (text: string, stretch: number, weight = 900) => {
    if (!probe) {
        probe = document.createElement('span');
        probe.style.cssText = `position:absolute;white-space:pre;font-size:${PROOF}px`;
        backstage().append(probe);
    }
    probe.style.fontWeight = String(weight);
    probe.style.fontStretch = `${stretch}%`;
    probe.textContent = text;
    return probe.getBoundingClientRect().width / PROOF;
};

const BODY = 200;
const SIDE = BODY * 2;
const known = new Map<string, [number, number]>();
let sheet: CanvasRenderingContext2D | null = null;

/** Aire a la izquierda y a la derecha de una letra, en em. */
const air = (char: string, stretch: number, weight: number): [number, number] => {
    const wide = nearest(stretch)[0];
    const key = `${char} ${wide} ${weight}`;
    const saved = known.get(key);
    if (saved) return saved;
    if (!sheet) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = SIDE;
        backstage().append(canvas);
        sheet = canvas.getContext('2d', { willReadFrequently: true })!;
    }
    setType(sheet, BODY, wide, weight);
    const m = sheet.measureText(char);
    let left = -m.actualBoundingBoxLeft;
    let right = m.width - m.actualBoundingBoxRight;
    // Safari informa cero cuando la tinta queda adentro de la letra: se busca en los píxeles.
    if (left <= 0 && right <= 0) {
        const x0 = BODY / 2;
        sheet.clearRect(0, 0, SIDE, SIDE);
        sheet.fillText(char, x0, BODY * 1.4);
        const { data } = sheet.getImageData(0, 0, SIDE, SIDE);
        let first = SIDE;
        let last = -1;
        for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 128) continue;
            const x = ((i - 3) / 4) % SIDE;
            first = Math.min(first, x);
            last = Math.max(last, x);
        }
        if (last >= 0) {
            left = first - x0;
            right = m.width - (last + 1 - x0);
        }
    }
    const found: [number, number] = [left / BODY, right / BODY];
    // Antes de que cargue la tipografía se mide otra letra: eso no se guarda.
    if (ready) known.set(key, found);
    return found;
};

/** Aire a la izquierda de la primera letra y a la derecha de la última, en em. */
export const bearings = (text: string, stretch: number, weight = 900) => ({
    left: air(text[0], stretch, weight)[0],
    right: air(text[text.length - 1], stretch, weight)[1],
});
