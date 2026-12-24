import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { chase, clamp, lockScroll, onFrame, reduced } from '../../../lib/frame';
import { COUNT } from '../../../lib/ParticleField';

const SEEN = 'gm-seen';
const MIN_TIME = 1200;
const MAX_TIME = 4000;

/** La hoja de carga se muestra una vez por visita. */
export const skipsLoader = () => {
    try {
        return reduced || sessionStorage.getItem(SEEN) === '1';
    } catch {
        return reduced;
    }
};

/** Línea de rotura del papel, de arriba hacia abajo. `off` corre el borde para que asome la fibra. */
const tear = (off: number, wild: number) => {
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const points: string[] = [];
    const steps = 46;
    for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * 100;
        const x = 63 - y * 0.24 + Math.sin(i * 0.62) * 1.5 + random() * 0.55 + off + random() * wild;
        points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
    return points;
};

interface Props {
    loaded: boolean;
    onTear: () => void;
}

/** Una hoja que cuenta los puntos que va imprimiendo y después se arranca. */
export const Preloader: React.FC<Props> = ({ loaded, onTear }) => {
    const { t, language } = useCopy();
    const [stage, setStage] = useState<'count' | 'tear' | 'gone'>('count');
    const root = useRef<HTMLDivElement>(null);
    const isLoaded = useRef(loaded);
    isLoaded.current = loaded;

    const clips = useMemo(() => {
        const left = (off: number, wild: number) => `polygon(0% 0%, ${tear(off, wild).join(', ')}, 0% 100%)`;
        const right = (off: number, wild: number) => `polygon(100% 0%, ${tear(off, wild).join(', ')}, 100% 100%)`;
        // Mientras cuenta, cada mitad tapa un poco a la otra y la hoja parece entera.
        return [
            { fiber: left(0.5, 0.35), torn: left(-0.5, 0), whole: left(1, 0) },
            { fiber: right(-0.5, 0.35), torn: right(0.5, 0), whole: right(-1, 0) },
        ];
    }, []);

    useEffect(() => {
        lockScroll(true);
        const numbers = root.current!.querySelectorAll<HTMLElement>('[data-count]');
        const format = new Intl.NumberFormat(language === 'es' ? 'es-AR' : 'en-US');
        const start = performance.now();
        let shown = 0;
        const stop = onFrame((now, dt) => {
            const spent = now - start;
            const ready = isLoaded.current || spent > MAX_TIME;
            const goal = Math.min(spent / MIN_TIME, ready ? 1 : 0.9);
            shown = chase(shown, goal, 0.16, dt);
            if (goal === 1 && shown > 0.992) shown = 1;
            const text = format.format(Math.round(COUNT * shown));
            numbers.forEach((n) => {
                n.textContent = text;
                n.style.fontStretch = `${62 + 63 * clamp(shown)}%`;
            });
            if (shown < 1) return;
            stop();
            setStage('tear');
        });
        return () => {
            stop();
            lockScroll(false);
        };
    }, []);

    useEffect(() => {
        if (stage !== 'tear') return;
        lockScroll(false);
        const open = window.setTimeout(onTear, 260);
        const gone = window.setTimeout(() => {
            setStage('gone');
            try {
                sessionStorage.setItem(SEEN, '1');
            } catch {
                /* sin almacenamiento se vuelve a mostrar, no pasa nada */
            }
        }, 1300);
        return () => {
            window.clearTimeout(open);
            window.clearTimeout(gone);
        };
    }, [stage]);

    if (stage === 'gone') return null;
    return (
        <div ref={root} className={`loader is-${stage}`} aria-hidden="true">
            {clips.map((clip, i) => (
                <div key={i} className="loader__half">
                    <div className="loader__fiber" style={{ clipPath: clip.fiber }} />
                    <div className="loader__sheet" style={{ clipPath: stage === 'count' ? clip.whole : clip.torn }}>
                        <strong data-count>0</strong>
                        <p>{t.loader}</p>
                        <span className="loader__inks">
                            <i />
                            <i />
                            <i />
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};
