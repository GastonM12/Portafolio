import React, { createContext, useContext, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { reduced } from '../lib/frame';

export type Theme = 'light' | 'dark';

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme as Theme);

    // La barra del navegador, en el teléfono, sigue a la tira de arriba.
    useEffect(() => {
        const strip = getComputedStyle(document.documentElement).getPropertyValue('--color-strip').trim();
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', strip);
    }, [theme]);

    const toggleTheme = () => {
        const next: Theme = theme === 'light' ? 'dark' : 'light';
        const apply = () => {
            document.documentElement.dataset.theme = next;
            flushSync(() => setTheme(next));
        };
        try {
            localStorage.setItem('gm-theme', next);
        } catch {
            /* sin almacenamiento el tema dura lo que dure la visita */
        }
        if (reduced || !document.startViewTransition) apply();
        else document.startViewTransition(apply);
    };

    return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme se usa dentro de ThemeProvider');
    return context;
};
