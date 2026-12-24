import React, { useEffect, useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { chase, clamp, lerp, pointer, reduced, scroll, scrollTo, useFrame, useInView } from '../../../lib/frame';
import { useMedia } from '../../../lib/useMedia';
import { Edge } from '../../../ui/Edge';
import { FitText } from '../../../ui/FitText';
import { Stage } from '../../../ui/Stage';
import { getLines, sites } from '../services/reosData';
import { Ticket } from './Ticket';
import { Visor } from './Visor';

/**
 * El proyecto principal. El scroll hace avanzar un ticket que sale de la caja de
 * abajo; un láser lee el renglón que le pasa por delante y ese renglón elige la
 * captura y lo que dice el visor. Con el mouse arriba del papel, el láser lo sigue.
 */
export const Reos: React.FC = () => {
    const { t, language } = useCopy();
    // Los mismos cortes que en reos.css. Un teléfono acostado usa la mesa de escritorio.
    const wide = useMedia('(min-width: 900px), (min-width: 640px) and (max-height: 560px)');
    const phone = useMedia('(max-width: 599px)');
    const lines = getLines(language);
    const [active, setActive] = useState(0);
    const body = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const paper = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLOListElement>(null);
    const laser = useRef<HTMLElement>(null);
    const till = useRef<HTMLDivElement>(null);
    const sticker = useRef<HTMLParagraphElement>(null);
    const originY = useRef(0.5);
    const beam = useRef({ y: 0, rest: 0, heat: 0 });
    /** El mouse lleva el láser hasta el renglón. El teclado y el dedo traen el renglón hasta el láser. */
    const mouse = useRef(true);
    const stuck = useInView(sticker, '0px 0px -12% 0px');

    useEffect(() => {
        const move = (e: PointerEvent) => void (mouse.current = e.pointerType === 'mouse');
        const key = () => void (mouse.current = false);
        window.addEventListener('pointermove', move, { passive: true });
        window.addEventListener('pointerdown', move, { passive: true });
        window.addEventListener('keydown', key);
        return () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerdown', move);
            window.removeEventListener('keydown', key);
        };
    }, []);

    useFrame(body, (_, dt) => {
        const b = beam.current;
        const sheet = paper.current!.getBoundingClientRect();
        const plate = stage.current!.getBoundingClientRect();
        const slot = till.current!.getBoundingClientRect().top;
        b.rest = wide ? window.innerHeight * 0.6 : lerp(plate.bottom, slot, 0.5);
        const over =
            mouse.current &&
            pointer.inside &&
            pointer.x > sheet.left &&
            pointer.x < sheet.right &&
            pointer.y > sheet.top &&
            pointer.y < slot;
        const goal = over ? pointer.y : b.rest;
        // Mientras el papel no llegó a su altura el láser no tiene qué leer: espera en su lugar.
        const reading = b.y > sheet.top && b.y < sheet.bottom;
        b.y = reading && !reduced ? chase(b.y, goal, 0.32, dt) : goal;
        laser.current!.style.transform = `translate3d(0, ${(b.y - sheet.top).toFixed(1)}px, 0)`;
        laser.current!.classList.toggle('is-lit', reading);

        const rows = [...list.current!.children].map((el) => el.getBoundingClientRect());
        const i = clamp(rows.filter((r) => r.top <= b.y).length - 1, 0, rows.length - 1);
        if (i !== active) {
            originY.current = clamp((b.y - plate.top) / plate.height);
            setActive(i);
        }
        const heat = chase(b.heat, clamp(Math.abs(scroll.v) / 9), 0.2, dt);
        if (Math.abs(heat - b.heat) > 0.004) till.current!.style.setProperty('--heat', heat.toFixed(2));
        b.heat = heat;
    });

    const read = (i: number) => {
        if (mouse.current) return;
        const row = list.current!.children[i].getBoundingClientRect();
        scrollTo(window.scrollY + row.top + Math.min(row.height / 2, 60) - beam.current.rest);
    };

    return (
        <section id="reos" className="reos sheet--reos">
            <Edge />
            <div className="reos__head">
                <FitText as="h2" plate size={(w) => w * 0.36} className="reos__title">
                    REOS
                </FitText>
                <p ref={sticker} className={`reos__sticker ${stuck ? 'is-stuck' : ''}`}>
                    <span>{t.reos.sticker}</span>
                </p>
                <div className="reos__intro">
                    <p className="reos__lead">{t.reos.lead}</p>
                    <div className="reos__links">
                        {sites.map((s, i) => (
                            <a key={s.url} className={`button fill ${i ? 'button--line' : ''}`} href={s.url} target="_blank" rel="noreferrer">
                                <span>{s.label}</span>
                            </a>
                        ))}
                        <p>{t.reos.closed}</p>
                    </div>
                </div>
            </div>
            <div ref={body} className="reos__body">
                <div className="reos__desk">
                    <figure className="reos__stage">
                        <div ref={stage}>
                            <Stage
                                key={phone ? 'cel' : 'ancho'}
                                plates={lines.map((l) => ({ image: phone ? l.imagePhone : l.image }))}
                                active={active}
                                originY={originY}
                                alt={lines[active].alt}
                            />
                        </div>
                        <figcaption>{t.reos.sample}</figcaption>
                    </figure>
                    <div ref={paper} className="ticket">
                        <Ticket lines={lines} active={active} list={list} laser={laser} onRead={read} />
                    </div>
                </div>
                <div ref={till} className="till" aria-hidden="true">
                    <Visor name={lines[active].sign} data={lines[active].data} />
                </div>
            </div>
        </section>
    );
};
