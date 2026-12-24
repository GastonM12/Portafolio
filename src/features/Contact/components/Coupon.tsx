import React, { useEffect, useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { contact } from '../services/contactData';
import { writeMessage } from '../services/message';

interface BlankProps {
    label: string;
    hint: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete: string;
}

/** Un espacio para completar que mide lo mismo que lo escrito. */
const Blank: React.FC<BlankProps> = ({ label, hint, value, onChange, autoComplete }) => (
    <span className={`blank ${value ? 'is-filled' : ''}`}>
        <span className="blank__size" aria-hidden="true">
            {value || hint}
        </span>
        <input
            type="text"
            size={1}
            maxLength={40}
            aria-label={label}
            placeholder={hint}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            autoComplete={autoComplete}
            autoCapitalize="words"
            spellCheck={false}
        />
    </span>
);

interface PickProps {
    label: string;
    options: string[];
    value: number;
    onChange: (value: number) => void;
}

const Pick: React.FC<PickProps> = ({ label, options, value, onChange }) => (
    <span className="blank blank--pick is-filled">
        <span className="blank__size" aria-hidden="true">
            {options[value]}
        </span>
        <select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))}>
            {options.map((option, i) => (
                <option key={option} value={i}>
                    {option}
                </option>
            ))}
        </select>
    </span>
);

/** La línea de puntos: guiones de largo cero con la punta redondeada. */
const Dots: React.FC = () => (
    <svg className="coupon__dots" width="100%" height="100%" aria-hidden="true">
        <rect width="100%" height="100%" />
    </svg>
);

/**
 * El cupón para recortar: una oración con espacios que arma el mensaje y lo
 * abre en WhatsApp o en el correo. No guarda ni manda nada por su cuenta.
 */
export const Coupon: React.FC = () => {
    const { t } = useCopy();
    const c = t.contact.coupon;
    const [name, setName] = useState('');
    const [company, setCompany] = useState('');
    const [why, setWhy] = useState(0);
    const [when, setWhen] = useState(0);
    const [cut, setCut] = useState(false);
    const send = useRef<HTMLAnchorElement>(null);
    const timer = useRef(0);
    useEffect(() => () => window.clearTimeout(timer.current), []);

    const text = encodeURIComponent(writeMessage(c, { name, company, why, when }));

    // Se recorta al mandarlo y al rato vuelve a estar pegado, por si hace falta otro.
    const snip = () => {
        setCut(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCut(false), 6000);
    };

    // Con dos campos y sin botón de envío, el navegador ignora la tecla Enter.
    const enter = (e: React.KeyboardEvent) => {
        if (e.key !== 'Enter' || e.nativeEvent.isComposing || !(e.target instanceof HTMLInputElement)) return;
        e.preventDefault();
        send.current?.click();
    };

    return (
        <form
            className={`coupon ${cut ? 'is-cut' : ''}`}
            aria-label={c.label}
            onKeyDown={enter}
            onSubmit={(e) => e.preventDefault()}
        >
            <div className="coupon__line" aria-hidden="true">
                <Dots />
                <span>{cut ? c.done : c.cut}</span>
            </div>
            <div className="coupon__paper">
                <Dots />
                <p className="coupon__text">
                    {c.hi}{' '}
                    <span className="coupon__keep">
                        <Blank label={c.nameLabel} hint={c.name} value={name} onChange={setName} autoComplete="name" />,
                    </span>{' '}
                    {c.from}{' '}
                    <span className="coupon__keep">
                        <Blank label={c.companyLabel} hint={c.company} value={company} onChange={setCompany} autoComplete="organization" />.
                    </span>{' '}
                    {c.about} <Pick label={c.whyLabel} options={c.whys} value={why} onChange={setWhy} /> {c.talk}{' '}
                    <span className="coupon__keep">
                        <Pick label={c.whenLabel} options={c.whens} value={when} onChange={setWhen} />.
                    </span>
                </p>
                <div className="coupon__send">
                    <a
                        ref={send}
                        className="button button--action fill"
                        href={`${contact.whatsapp.url}?text=${text}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={snip}
                    >
                        <span>{c.whatsapp}</span>
                    </a>
                    <a
                        className="button button--line fill"
                        href={`mailto:${contact.email}?subject=${encodeURIComponent(c.subject)}&body=${text}`}
                        onClick={snip}
                    >
                        <span>{c.mail}</span>
                    </a>
                </div>
            </div>
            <p className="sr-only" role="status">
                {cut ? c.done : ''}
            </p>
        </form>
    );
};
