import React, { useEffect, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { reduced } from '../../../lib/frame';
import { goTo } from '../../../lib/goTo';
import { Odometer } from '../../../ui/Odometer';
import { Tabs } from './Tabs';

const clock = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Cordoba',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

const useSantaFeTime = () => {
    const [time, setTime] = useState(() => clock.format(new Date()));
    useEffect(() => {
        const timer = window.setInterval(() => setTime(clock.format(new Date())), 1000);
        return () => window.clearInterval(timer);
    }, []);
    return time;
};

/** Se recarga la página: el movimiento se decide antes del primer render. */
const toggleEffects = () => {
    try {
        localStorage.setItem('gm-motion', reduced ? 'on' : 'off');
        location.reload();
    } catch {
        /* sin almacenamiento no hay dónde guardar la elección */
    }
};

export const Footer: React.FC = () => {
    const { t } = useCopy();
    const time = useSantaFeTime();
    return (
        <footer className="foot sheet--wall">
            <Tabs />
            <div className="foot__row">
                <p className="foot__clock">
                    <Odometer value={time} />
                    <span>{t.contact.clock}</span>
                </p>
                <div className="foot__links">
                    <button type="button" onClick={toggleEffects}>
                        {reduced ? t.contact.move : t.contact.still}
                    </button>
                    <a href="#inicio" onClick={goTo('inicio')}>
                        {t.contact.top}
                    </a>
                </div>
            </div>
        </footer>
    );
};
