import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import React, { useEffect, useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { coarse, reduced } from '../../../lib/frame';
import { contact } from '../../Contact/services/contactData';
import { useChatBot } from '../hooks/useChatBot';
import { Answer } from './Answer';

const POINTS = 18;
/** Estrella de oferta, como las de los carteles de supermercado. */
const burst = Array.from({ length: POINTS * 2 }, (_, i) => {
    const angle = (i / (POINTS * 2)) * Math.PI * 2;
    const r = i % 2 ? 42 : 50;
    return `${(50 + Math.cos(angle) * r).toFixed(1)},${(50 + Math.sin(angle) * r).toFixed(1)}`;
}).join(' ');

/** Donde ya hay botones de contacto el calco no va. */
const HIDDEN_ON = ['inicio', 'reos', 'contacto', 'pie'];

/** Qué hoja hay debajo del calco. Sobre la roja cambia de tinta. */
const useSheetBelow = () => {
    const [sheet, setSheet] = useState('inicio');
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setSheet(e.target.id || 'pie')),
            { rootMargin: '-88% 0px -11% 0px' },
        );
        document.querySelectorAll('main > section, .foot').forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);
    return sheet;
};

interface Props {
    open: boolean;
    setOpen: (open: boolean) => void;
}

export const ChatBot: React.FC<Props> = ({ open, setOpen }) => {
    const { t } = useCopy();
    const { messages, isLoading, send } = useChatBot();
    const [input, setInput] = useState('');
    const sheet = useSheetBelow();
    const trigger = useRef<HTMLButtonElement>(null);
    const field = useRef<HTMLInputElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const log = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const opener = document.activeElement as HTMLElement | null;
        // En el teléfono el foco va al panel, para no abrir el teclado de prepo.
        (coarse ? panel : field).current?.focus({ preventScroll: true });
        const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', key);
        return () => {
            window.removeEventListener('keydown', key);
            // El foco vuelve a donde estaba. El calco se desmonta al abrir, así que ese es otro botón.
            window.setTimeout(() => (opener?.isConnected ? opener : trigger.current)?.focus({ preventScroll: true }), 0);
        };
    }, [open]);

    useEffect(() => {
        log.current?.scrollTo({ top: log.current.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
    }, [messages, isLoading]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        send(input);
        setInput('');
    };

    return (
        <div className="chat">
            <AnimatePresence>
                {!open && !HIDDEN_ON.includes(sheet) && (
                    <m.button
                        ref={trigger}
                        type="button"
                        className={`chat__sticker ${sheet === 'proyectos' ? 'is-ink' : ''}`}
                        aria-label={t.chat.openLabel}
                        aria-haspopup="dialog"
                        onClick={() => setOpen(true)}
                        initial={{ scale: 0, rotate: 60 }}
                        animate={{ scale: 1, rotate: -10 }}
                        exit={{ scale: 0, rotate: -80, transition: { duration: 0.2 } }}
                        whileHover={{ rotate: 6, scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    >
                        <svg viewBox="0 0 100 100" aria-hidden="true">
                            <polygon points={burst} />
                        </svg>
                        <span className={t.chat.open.length > 7 ? '' : 'is-short'}>{t.chat.open}</span>
                        {/* En el teléfono entra solo el signo, para tapar lo menos posible. */}
                        <span className="chat__mark">?</span>
                    </m.button>
                )}
                {open && (
                    <m.div
                        ref={panel}
                        role="dialog"
                        aria-labelledby="chat-titulo"
                        tabIndex={-1}
                        className="chat__panel"
                        data-lenis-prevent
                        initial={{ y: 60, rotate: 4, clipPath: 'inset(100% 0% 0% 0%)' }}
                        animate={{ y: 0, rotate: 0, clipPath: 'inset(-2% -2% -2% -2%)' }}
                        exit={{ y: 60, rotate: 3, clipPath: 'inset(100% 0% 0% 0%)', transition: { duration: 0.24, ease: [0.7, 0, 0.84, 0] } }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <header>
                            <div>
                                <h2 id="chat-titulo">{t.chat.title}</h2>
                                <p>{t.chat.sub}</p>
                            </div>
                            <button type="button" onClick={() => setOpen(false)}>
                                {t.chat.close}
                            </button>
                        </header>
                        <div ref={log} className="chat__log" role="log" aria-live="polite">
                            <div className="chat__msg">{t.chat.hello}</div>
                            {messages.map((msg) => (
                                <m.div
                                    key={msg.id}
                                    className={`chat__msg ${msg.role === 'user' ? 'is-mine' : ''}`}
                                    initial={{ y: 22, rotate: msg.role === 'user' ? 3 : -3 }}
                                    animate={{ y: 0, rotate: 0 }}
                                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                                >
                                    {msg.role === 'user' ? msg.text : <Answer text={msg.text} />}
                                    {msg.failed && msg.role === 'assistant' && (
                                        <a className="chat__wa" href={contact.whatsapp.url} target="_blank" rel="noreferrer">
                                            WhatsApp {contact.whatsapp.label}
                                        </a>
                                    )}
                                </m.div>
                            ))}
                            {isLoading && (
                                <div className="chat__msg chat__typing">
                                    <span className="sr-only">{t.chat.typing}</span>
                                    <i />
                                    <i />
                                    <i />
                                </div>
                            )}
                        </div>
                        {messages.length === 0 && (
                            <ul className="chat__chips">
                                {t.chat.chips.map((chip) => (
                                    <li key={chip}>
                                        <button type="button" onClick={() => send(chip)}>
                                            {chip}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <form onSubmit={submit}>
                            <label className="sr-only" htmlFor="chat-pregunta">
                                {t.chat.label}
                            </label>
                            <input
                                ref={field}
                                id="chat-pregunta"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={t.chat.placeholder}
                                autoComplete="off"
                                enterKeyHint="send"
                            />
                            <button type="submit" className="button button--action fill" disabled={isLoading || !input.trim()}>
                                <span>{t.chat.send}</span>
                            </button>
                        </form>
                    </m.div>
                )}
            </AnimatePresence>
        </div>
    );
};
