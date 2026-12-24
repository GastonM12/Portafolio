import React, { useMemo, useRef } from 'react';
import { useCopy } from '../../../content/copy';
import { clamp, reduced, useFrame } from '../../../lib/frame';
import { Odometer } from '../../../ui/Odometer';
import { getFigures, getStatement } from '../services/profileData';
import { Vignette } from './Vignette';

export const Profile: React.FC = () => {
    const { t, language } = useCopy();
    const statement = useRef<HTMLParagraphElement>(null);
    const words = useMemo(() => getStatement(language), [language]);
    const printed = useRef(-1);

    // El texto se va entintando palabra por palabra a medida que sube.
    useFrame(
        statement,
        () => {
            const el = statement.current;
            if (!el || reduced) return;
            const box = el.getBoundingClientRect();
            const vh = window.innerHeight;
            const done = clamp((vh * 0.82 - box.top) / (box.height + vh * 0.16));
            const count = Math.round(done * words.length);
            if (count === printed.current) return;
            printed.current = count;
            [...el.children].forEach((w, i) => w.classList.toggle('is-inked', i < count));
        },
        [words],
    );

    return (
        <section id="perfil" className="profile" aria-labelledby="perfil-titulo">
            <h2 id="perfil-titulo" className="sr-only">
                {t.profile.title}
            </h2>
            <p ref={statement} className="profile__text" key={language}>
                {words.map((w, i) => (
                    <React.Fragment key={i}>
                        <span className={`ink ${reduced ? 'is-inked' : ''}`}>
                            {w.text}
                            {w.chip && <Vignette kind={w.chip} />}
                            {w.after}
                        </span>{' '}
                    </React.Fragment>
                ))}
            </p>
            <dl className="figures">
                {getFigures(language).map((f) => (
                    <div key={f.label} className="figures__row fill">
                        <dt>
                            {f.label}
                            <small>{f.where}</small>
                        </dt>
                        <dd>
                            <Odometer value={f.value} />
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
};
