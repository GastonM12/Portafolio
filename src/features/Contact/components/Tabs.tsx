import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import React, { useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { copyText } from '../../../lib/copyText';
import { chase, clamp, coarse, reduced, scroll, useFrame } from '../../../lib/frame';
import { useMedia } from '../../../lib/useMedia';
import { contact } from '../services/contactData';

/**
 * Los papelitos para arrancar de abajo del afiche. Se tiran con el mouse o se
 * tocan: caen y dejan el contacto copiado. Los lectores de pantalla no los ven
 * porque los enlaces de arriba y el botón de copiar hacen lo mismo.
 */
export const Tabs: React.FC = () => {
    const { t } = useCopy();
    const total = useMedia('(min-width: 900px)') ? 12 : 6;
    const [torn, setTorn] = useState<number[]>([]);
    const [note, setNote] = useState<{ text: string; id: number } | null>(null);
    const row = useRef<HTMLDivElement>(null);
    const sway = useRef(0);

    // Corre viento: al scrollear se levantan todos.
    useFrame(row, (time, dt) => {
        if (reduced) return;
        sway.current = chase(sway.current, clamp(scroll.v / 30, -1, 1), 0.08, dt);
        row.current!.style.setProperty('--sway', (sway.current * 16 + Math.sin(time / 900) * 1.4).toFixed(2));
    });

    const tear = async (i: number) => {
        if (torn.includes(i)) return;
        setTorn((list) => [...list, i]);
        const phone = i % 2 === 1;
        const done = await copyText(phone ? contact.whatsapp.label : contact.email);
        if (done) setNote({ text: phone ? t.contact.tornPhone : t.contact.torn, id: i });
    };

    const left = total - torn.filter((i) => i < total).length;
    return (
        <div className="tabs" data-tabs>
            <div ref={row} className="tabs__row" aria-hidden="true">
                {Array.from({ length: total }, (_, i) => (
                    <div key={i} className="tabs__slot">
                        <AnimatePresence>
                            {!torn.includes(i) && (
                                <m.button
                                    type="button"
                                    tabIndex={-1}
                                    className="tab"
                                    data-cursor={t.contact.tear}
                                    style={{ originY: 0, '--k': 0.6 + ((i * 7) % 5) * 0.2, '--tilt': `${((i * 5) % 3) - 1}deg` } as object}
                                    drag={!coarse && !reduced}
                                    dragSnapToOrigin
                                    dragMomentum={false}
                                    dragElastic={1}
                                    initial={{ y: '-101%' }}
                                    animate={{ y: 0 }}
                                    exit={
                                        reduced
                                            ? { opacity: 0 }
                                            : { y: 1000, x: (i % 3) * 90 - 90, rotate: i % 2 ? 70 : -85, zIndex: 5, transition: { duration: 1.15, ease: [0.5, 0, 0.85, 0.6] } }
                                    }
                                    transition={{ type: 'spring', stiffness: 220, damping: 20, delay: i * 0.04 }}
                                    onDragEnd={(_, info) => Math.hypot(info.offset.x, info.offset.y) > 46 && tear(i)}
                                    onTap={() => tear(i)}
                                >
                                    <span className="tab__paper">
                                        <b>Gaston Mori</b>
                                        <span>{i % 2 ? contact.whatsapp.label : contact.email}</span>
                                    </span>
                                </m.button>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>
            <p className="tabs__note" role="status">
                <AnimatePresence mode="wait">
                    {note && left > 0 && (
                        <m.span
                            key={note.id}
                            initial={{ scale: 0, rotate: -16 }}
                            animate={{ scale: 1, rotate: -4 }}
                            exit={{ scale: 0, transition: { duration: 0.12 } }}
                            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                        >
                            {note.text}
                        </m.span>
                    )}
                </AnimatePresence>
            </p>
            {left === 0 && (
                <button
                    type="button"
                    className="button button--action fill tabs__restock"
                    onClick={() => {
                        setTorn([]);
                        setNote(null);
                    }}
                >
                    <span>{t.contact.restock}</span>
                </button>
            )}
        </div>
    );
};
