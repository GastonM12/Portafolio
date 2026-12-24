import { useLayoutEffect } from 'react';

const WIDE = { min: 62, max: 125 };
let probe: HTMLSpanElement | null = null;

/** Ancho de un texto, en em, para un ancho de letra dado. */
export const measure = (text: string, stretch: number, weight = 900) => {
    if (!probe) {
        // La caja mide cero y recorta: a 100 px un texto largo le ensancharía la página al teléfono.
        const box = document.createElement('div');
        box.setAttribute('aria-hidden', 'true');
        box.style.cssText = 'position:absolute;top:0;left:0;width:0;height:0;overflow:hidden;visibility:hidden;contain:strict';
        probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;white-space:pre;font-size:100px';
        box.append(probe);
        document.body.append(box);
    }
    probe.style.fontWeight = String(weight);
    probe.style.fontStretch = `${stretch}%`;
    probe.textContent = text;
    return probe.getBoundingClientRect().width / 100;
};

const STRETCH_NAMES: [number, CanvasFontStretch][] = [
    [62.5, 'extra-condensed'],
    [75, 'condensed'],
    [87.5, 'semi-condensed'],
    [100, 'normal'],
    [112.5, 'semi-expanded'],
    [125, 'expanded'],
];

/** Aire a la izquierda de la primera letra y a la derecha de la última, en em. */
export const bearings = (text: string, stretch: number, weight = 900) => {
    const ctx = document.createElement('canvas').getContext('2d')!;
    const nearest = STRETCH_NAMES.reduce((a, b) => (Math.abs(b[0] - stretch) < Math.abs(a[0] - stretch) ? b : a));
    ctx.font = `${weight} 100px "Archivo Variable"`;
    ctx.fontStretch = nearest[1]; // después de font, que lo reinicia
    const first = ctx.measureText(text[0]);
    const last = ctx.measureText(text[text.length - 1]);
    return { left: -first.actualBoundingBoxLeft / 100, right: (last.width - last.actualBoundingBoxRight) / 100 };
};

/**
 * Compone una línea como en los afiches de tipos de madera: elige el ancho de
 * letra que hace que el texto ocupe justo el ancho disponible. Si ni con la
 * letra más angosta entra, achica el cuerpo; si ni con la más ancha llena, lo
 * agranda hasta `max`.
 */
export const useFit = (
    ref: React.RefObject<HTMLElement | null>,
    text: string,
    { size, max = Infinity, weight = 900 }: { size: (width: number) => number; max?: number; weight?: number },
) => {
    useLayoutEffect(() => {
        const el = ref.current;
        const box = el?.parentElement;
        if (!el || !box) return;
        let last = 0;
        const fit = (force = false) => {
            const style = getComputedStyle(box);
            const width = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            if (width <= 0 || (!force && Math.abs(width - last) < 0.5)) return;
            last = width;
            // Ancho de la tinta: sin el aire a los costados de la primera y la última letra.
            const ink = (stretch: number) => {
                const air = bearings(text, stretch, weight);
                return measure(text, stretch, weight) - air.left - air.right;
            };
            const smallest = width / ink(WIDE.max);
            const largest = width / ink(WIDE.min);
            const px = Math.min(max, Math.max(smallest, Math.min(largest, size(width))));
            let lo = WIDE.min;
            let hi = WIDE.max;
            if (px * ink(WIDE.max) <= width) lo = hi;
            for (let i = 0; i < 8 && hi - lo > 0.1; i++) {
                const mid = (lo + hi) / 2;
                if (ink(mid) * px > width) hi = mid;
                else lo = mid;
            }
            el.style.setProperty('--fit-size', `${px.toFixed(2)}px`);
            el.style.setProperty('--fit-wide', `${lo.toFixed(2)}%`);
            el.style.setProperty('--fit-air', bearings(text, lo, weight).left.toFixed(4));
        };
        fit();
        const ro = new ResizeObserver(() => fit());
        ro.observe(box);
        let alive = true;
        document.fonts.load(`${weight} 100px "Archivo Variable"`).then(() => alive && fit(true));
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [text]);
};
