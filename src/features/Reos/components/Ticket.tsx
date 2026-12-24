import React from 'react';
import { useCopy } from '../../../content/copy';
import { getLines, sites } from '../services/reosData';
import { Logo } from './Logo';
import { Qr } from './Qr';

interface Props {
    lines: ReturnType<typeof getLines>;
    active: number;
    list: React.RefObject<HTMLOListElement | null>;
    laser: React.RefObject<HTMLElement | null>;
    /** Lleva un renglón hasta el láser. */
    onRead: (i: number) => void;
}

/** REOS contado en su propio ticket, con el mismo formato que imprime el sistema. */
export const Ticket: React.FC<Props> = ({ lines, active, list, laser, onRead }) => {
    const { t } = useCopy();
    const k = t.reos.ticket;
    return (
        <>
            <div className="ticket__head">
                <Logo />
                <p>
                    <strong>REOS</strong>
                    {k.what}
                </p>
                <p>{k.by}</p>
            </div>
            <div className="ticket__kind">
                <p aria-hidden="true">
                    X<small>{k.noFiscal}</small>
                </p>
                <p>
                    <strong>{k.kind}</strong>
                    {k.state}
                    <br />
                    {k.code}
                </p>
            </div>
            <ol ref={list} className="ticket__lines">
                {lines.map((line, i) => (
                    <li key={line.id} className={i === active ? 'is-on' : ''}>
                        <h3>
                            <button type="button" aria-current={i === active ? 'true' : undefined} onClick={() => onRead(i)} onFocus={() => onRead(i)}>
                                <span>{line.name}</span> <small>{line.value}</small>
                            </button>
                        </h3>
                        <p>{line.text}</p>
                    </li>
                ))}
            </ol>
            <p className="ticket__total">
                <span>{k.total}</span> <span>{k.one}</span>
            </p>
            <div className="ticket__box">
                <p>{k.tech}</p>
                <dl>
                    {k.stack.map(([part, tools]) => (
                        <div key={part}>
                            <dt>{part}</dt>
                            <dd>{tools}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <div className="ticket__foot">
                <Qr />
                <p>{k.scan}</p>
                <p className="ticket__sites">
                    {sites.map((s) => (
                        <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
                            {s.label}
                        </a>
                    ))}
                </p>
                <p>
                    <strong>{k.notValid}</strong>
                </p>
            </div>
            <i ref={laser} className="ticket__laser" aria-hidden="true" />
        </>
    );
};
