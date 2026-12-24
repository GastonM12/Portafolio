import { chase, coarse, onFrame, pointer, reduced } from './frame';

/** Distancia del cartelito al puntero y a los bordes de la ventana. */
const NEAR = 14;

/**
 * Interacciones globales del mouse, por delegación:
 *  - .cursor        cruz de registro que sigue al mouse y muestra `data-cursor`
 *  - data-magnetic  el elemento se inclina hacia el puntero
 *  - .fill          el relleno nace en el punto exacto por donde entra el puntero
 */
export const startInteractions = () => {
    if (coarse) return () => {};

    const el = document.createElement('div');
    el.className = 'cursor';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
        '<svg class="cursor__mark" viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="1.5">' +
        '<circle cx="23" cy="23" r="12" /><path d="M23 0v18M23 28v18M0 23h18M28 23h18" /></svg>' +
        '<span class="cursor__label"></span>';
    const label = el.lastElementChild as HTMLElement;
    document.body.append(el);

    let magnet: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    let wide = 0;
    let tall = 0;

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
        if (text && text !== label.textContent) {
            label.textContent = text;
            wide = label.offsetWidth;
            tall = label.offsetHeight;
        }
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

    const stop = onFrame((_, dt) => {
        const k = reduced ? 1 : 0.2;
        x = chase(x, pointer.x, k, dt);
        y = chase(y, pointer.y, k, dt);
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        // Cerca del borde derecho el cartelito se corre, y contra el de abajo sube: siempre se lee entero.
        const right = Math.min(NEAR, window.innerWidth - x - wide - NEAR);
        const below = y + tall + NEAR * 2 < window.innerHeight;
        label.style.translate = `${right}px ${below ? NEAR : -tall - NEAR}px`;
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
