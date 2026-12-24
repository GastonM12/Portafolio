import { coarse, lerp, onFrame, pointer, reduced } from './motion';

/**
 * Interacciones globales del mouse, por delegación:
 *  - .cursor        seguidor que muestra la etiqueta de `data-cursor`
 *  - data-magnetic  el elemento se inclina hacia el puntero
 *  - .fill          el relleno nace en el punto exacto por donde entra el puntero
 */
export const startInteractions = () => {
    if (coarse) return () => {};

    const el = document.createElement('div');
    el.className = 'cursor';
    el.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    el.append(label);
    document.body.append(el);

    let magnet: HTMLElement | null = null;
    let x = 0;
    let y = 0;

    const origin = (e: PointerEvent) => {
        const fill = (e.target as Element).closest?.<HTMLElement>('.fill');
        if (!fill || fill.contains(e.relatedTarget as Node)) return;
        const r = fill.getBoundingClientRect();
        fill.style.setProperty('--x', `${e.clientX - r.left}px`);
        fill.style.setProperty('--y', `${e.clientY - r.top}px`);
    };

    const over = (e: PointerEvent) => {
        origin(e);
        const hit = (e.target as Element).closest?.<HTMLElement>('[data-cursor], a, button');
        const text = hit?.dataset.cursor ?? '';
        el.classList.toggle('is-on', !!hit);
        el.classList.toggle('is-label', !!text);
        if (text) label.textContent = text;
        const next = (e.target as Element).closest?.<HTMLElement>('[data-magnetic]') ?? null;
        if (next !== magnet) {
            if (magnet) magnet.style.translate = '';
            magnet = reduced ? null : next;
        }
    };

    const move = (e: PointerEvent) => {
        if (!magnet) return;
        const r = magnet.getBoundingClientRect();
        const [tx, ty] = (magnet.style.translate || '0px 0px').split(' ').map(parseFloat);
        const cx = r.left - (tx || 0) + r.width / 2;
        const cy = r.top - (ty || 0) + r.height / 2;
        magnet.style.translate = `${(e.clientX - cx) * 0.28}px ${(e.clientY - cy) * 0.35}px`;
    };

    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', origin);
    document.addEventListener('pointermove', move, { passive: true });

    const stop = onFrame(() => {
        const k = reduced ? 1 : 0.2;
        x = lerp(x, pointer.x, k);
        y = lerp(y, pointer.y, k);
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.classList.toggle('is-visible', pointer.inside);
    });

    return () => {
        stop();
        document.removeEventListener('pointerover', over);
        document.removeEventListener('pointerout', origin);
        document.removeEventListener('pointermove', move);
        el.remove();
    };
};
