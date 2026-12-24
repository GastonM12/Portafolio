import { scrollTo } from './frame';

/** Navega a una sección con scroll suave y deja el enlace en la barra de direcciones. */
export const goTo = (id: string, before?: () => void) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    before?.();
    history.replaceState(null, '', id === 'inicio' ? location.pathname : `#${id}`);
    scrollTo(id === 'inicio' ? 0 : `#${id}`);
};
