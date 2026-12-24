import React, { useLayoutEffect, useRef } from 'react';
import { measure } from './useFit';

/**
 * Un título angosto que al activarse se ensancha hasta donde entra en su
 * renglón. Deja el ancho en --wide; cuándo usarlo lo decide el CSS.
 */
export const WideLabel: React.FC<{ children: string; max?: number }> = ({ children, max = 100 }) => {
    const ref = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
        const el = ref.current!;
        const row = el.parentElement!;
        const fit = () => {
            const size = parseFloat(getComputedStyle(el).fontSize);
            const others = ([...row.children] as HTMLElement[]).filter((c) => c !== el);
            const room = row.clientWidth - others.reduce((sum, c) => sum + c.offsetWidth + 20, 0);
            let lo = 62;
            let hi = max;
            for (let i = 0; i < 7; i++) {
                const mid = (lo + hi) / 2;
                if (measure(children, mid) * size > room) hi = mid;
                else lo = mid;
            }
            el.style.setProperty('--wide', `${lo.toFixed(1)}%`);
        };
        const ro = new ResizeObserver(fit);
        ro.observe(row);
        let alive = true;
        document.fonts.load('900 100px "Archivo Variable"').then(() => alive && fit());
        return () => {
            alive = false;
            ro.disconnect();
        };
    }, [children, max]);
    return (
        <span ref={ref} className="wide">
            {children}
        </span>
    );
};
