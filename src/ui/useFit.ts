import { useLayoutEffect } from 'react';
import { bearings, loadType, measure } from '../lib/type';

const WIDE = { min: 62, max: 125 };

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
        loadType(weight).then(() => alive && fit(true));
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [text]);
};
