import React from 'react';
import { useCopy } from '../../../content/copy';
import { coarse } from '../../../lib/frame';
import { goTo } from '../../../lib/goTo';
import { contact } from '../../Contact/services/contactData';
import { StretchWord } from './StretchWord';

export const Hero: React.FC<{ started: boolean }> = ({ started }) => {
    const { t } = useCopy();
    return (
        <section id="inicio" className={`hero ${started ? 'is-in' : ''}`}>
            <h1 className="sr-only">Gaston Mori, {t.hero.role}</h1>

            <div className="hero__stage">
                <p className="hero__offer">
                    <span>{t.hero.offer}</span>
                    <span>{t.hero.place}</span>
                </p>
                <StretchWord text="GASTON" drift={-1} started={started} className="hero__first" />
                <div id="retrato" className="hero__portrait" role="img" aria-label={t.hero.portrait} />
                <StretchWord text="MORI" drift={1} started={started} className="hero__last">
                    <b className="hero__hint">{coarse ? t.hero.hintTouch : t.hero.hint}</b>
                </StretchWord>
            </div>

            <div className="hero__band">
                <p className="hero__role" aria-hidden="true">
                    {t.hero.role}
                </p>
                <p className="hero__text">
                    {t.hero.text}{' '}
                    <a href="#reos" onClick={goTo('reos')}>
                        {t.hero.reos}
                    </a>
                </p>
                <div className="hero__actions">
                    <a className="button button--action fill" data-magnetic href="#contacto" onClick={goTo('contacto')}>
                        <span>{t.hero.talk}</span>
                    </a>
                    <a className="button button--line fill" data-magnetic href={contact.cv} download>
                        <span>{t.hero.cv}</span>
                    </a>
                </div>
            </div>
        </section>
    );
};
