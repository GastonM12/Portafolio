import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import React, { useEffect, useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { copyText } from '../../../lib/copyText';
import { reduced } from '../../../lib/frame';
import { FitText } from '../../../ui/FitText';
import { contact } from '../services/contactData';
import { Coupon } from './Coupon';

export const Contact: React.FC<{ onAsk: () => void }> = ({ onAsk }) => {
    const { t } = useCopy();
    const [copied, setCopied] = useState(false);
    const timer = useRef(0);
    useEffect(() => () => window.clearTimeout(timer.current), []);

    const copyEmail = async () => {
        if (!(await copyText(contact.email))) return;
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2200);
    };

    const rows = [
        { label: 'WhatsApp', value: contact.whatsapp.label, href: contact.whatsapp.url },
        { label: 'LinkedIn', value: contact.linkedin.label, href: contact.linkedin.url },
        { label: 'GitHub', value: contact.github.label, href: contact.github.url },
        { label: t.contact.cv, value: t.contact.cvDetail, href: contact.cv },
    ];

    return (
        <section id="contacto" className="contact" aria-labelledby="contacto-titulo">
            <h2 id="contacto-titulo" className="sr-only">
                {t.contact.title}
            </h2>
            {/* La palabra la escriben los puntos del retrato (ParticleCanvas). */}
            <div id="palabra" className="contact__word" role="img" aria-label={t.contact.word}>
                {/* Solo se ve si no hay WebGL. */}
                <FitText size={() => 0}>{t.contact.word}</FitText>
            </div>
            <div className="contact__body">
                <p className="contact__text">{reduced ? t.contact.textStill : t.contact.text}</p>
                <Coupon />
                <div className="contact__mail">
                    <a href={`mailto:${contact.email}`}>
                        <FitText size={(w) => w * 0.075}>{contact.email}</FitText>
                    </a>
                    <button type="button" className="button fill" aria-label={t.contact.copyLabel} onClick={copyEmail}>
                        <AnimatePresence mode="popLayout" initial={false}>
                            <m.span
                                key={String(copied)}
                                initial={{ y: 26, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -26, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                            >
                                {copied ? t.contact.copied : t.contact.copy}
                            </m.span>
                        </AnimatePresence>
                    </button>
                    <span className="sr-only" role="status">
                        {copied ? t.contact.copied : ''}
                    </span>
                </div>
                <ul className="contact__rows">
                    {rows.map((row) => (
                        <li key={row.label}>
                            <a className="fill" href={row.href} target="_blank" rel="noreferrer">
                                <b>{row.label}</b>
                                <span>{row.value}</span>
                            </a>
                        </li>
                    ))}
                    {/* El calco del chat no llega hasta acá: esta fila lo deja siempre a mano, también con teclado. */}
                    <li>
                        <button type="button" className="fill" aria-haspopup="dialog" onClick={onAsk}>
                            <b>{t.chat.open}</b>
                            <span>{t.contact.ask}</span>
                        </button>
                    </li>
                </ul>
            </div>
        </section>
    );
};
