import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import { useTheme } from '../../../context/ThemeContext';
import { useCopy } from '../../../content/copy';
import { clamp, lockScroll, onFrame, scroll } from '../../../lib/frame';
import { goTo } from '../../../lib/goTo';
import { Roll } from '../../../ui/Roll';

const sections = ['reos', 'trayectoria', 'proyectos', 'herramientas', 'contacto'] as const;

/** Sección que cruza la mitad de la pantalla. */
const useCurrent = () => {
    const [current, setCurrent] = useState('');
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
            { rootMargin: '-45% 0px -54% 0px' },
        );
        document.querySelectorAll('main > section').forEach((s) => io.observe(s));
        return () => io.disconnect();
    }, []);
    return current;
};

export const Navbar: React.FC = () => {
    const { t } = useCopy();
    const { toggleLanguage, language } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const [open, setOpen] = useState(false);
    const current = useCurrent();
    const progress = useRef<HTMLSpanElement>(null);
    const menuButton = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLElement>(null);

    useEffect(
        () =>
            onFrame(() => {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                if (progress.current) progress.current.style.transform = `scaleX(${clamp(scroll.y / max).toFixed(4)})`;
            }),
        [],
    );

    useEffect(() => {
        if (!open) return;
        lockScroll(true);
        menu.current?.querySelector('a')?.focus();
        const key = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
            if (e.key !== 'Tab') return;
            // El foco da la vuelta entre el menú y el botón que lo cierra.
            const items = [menuButton.current!, ...menu.current!.querySelectorAll<HTMLElement>('a, button')];
            const i = items.indexOf(document.activeElement as HTMLElement);
            const next = (i + (e.shiftKey ? -1 : 1) + items.length) % items.length;
            e.preventDefault();
            items[next].focus();
        };
        const wide = window.matchMedia('(min-width: 901px)');
        const close = () => setOpen(false);
        window.addEventListener('keydown', key);
        wide.addEventListener('change', close);
        return () => {
            lockScroll(false);
            window.removeEventListener('keydown', key);
            wide.removeEventListener('change', close);
            menuButton.current?.focus({ preventScroll: true });
        };
    }, [open]);

    return (
        <header className="strip">
            <a className="strip__name" href="#inicio" aria-label={t.nav.home} onClick={goTo('inicio', () => setOpen(false))}>
                Gaston Mori
            </a>
            <nav className="strip__nav" aria-label={t.nav.label}>
                {sections.map((id) => (
                    <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined} onClick={goTo(id)}>
                        {current === id && (
                            <m.i layoutId="strip-mark" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                        )}
                        <Roll>{t.nav[id]}</Roll>
                    </a>
                ))}
            </nav>
            <div className="strip__tools">
                <button type="button" className="strip__lang" aria-label={t.nav.lang} onClick={toggleLanguage}>
                    <Roll>{language === 'es' ? 'English' : 'Español'}</Roll>
                </button>
                <button
                    type="button"
                    className="strip__theme"
                    aria-label={theme === 'light' ? t.nav.dark : t.nav.light}
                    data-cursor={theme === 'light' ? t.nav.night : t.nav.day}
                    onClick={toggleTheme}
                >
                    <i />
                    <i />
                    <i />
                </button>
                <button
                    ref={menuButton}
                    type="button"
                    className="strip__menu"
                    aria-expanded={open}
                    aria-controls="menu"
                    onClick={() => setOpen((o) => !o)}
                >
                    {open ? t.nav.close : t.nav.menu}
                </button>
            </div>
            <span ref={progress} className="strip__progress" aria-hidden="true" />

            <AnimatePresence>
                {open && (
                    <m.nav
                        id="menu"
                        ref={menu}
                        className="menu"
                        aria-label={t.nav.label}
                        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                        exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {sections.map((id, i) => (
                            <m.a
                                key={id}
                                href={`#${id}`}
                                onClick={goTo(id, () => {
                                    setOpen(false);
                                    lockScroll(false);
                                })}
                                initial={{ y: 60, rotate: 4, opacity: 0 }}
                                animate={{ y: 0, rotate: 0, opacity: 1 }}
                                transition={{ delay: 0.12 + i * 0.05, type: 'spring', stiffness: 200, damping: 22 }}
                            >
                                {t.nav[id]}
                            </m.a>
                        ))}
                    </m.nav>
                )}
            </AnimatePresence>
        </header>
    );
};
