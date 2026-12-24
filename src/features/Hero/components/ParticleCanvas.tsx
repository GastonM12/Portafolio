import React, { useEffect, useRef } from 'react';
import portrait from '../../../assets/portrait.png';
import { clamp, lerp, onFrame, pointer, reduced, scroll, smooth } from '../../../lib/frame';
import { ParticleField } from '../../../lib/ParticleField';

interface Props {
    started: boolean;
    dark: boolean;
    word: string;
    onLoad: () => void;
}

/** Lo que se toca adentro de esto no hace explotar los puntos. */
const CONTROLS = 'a, button, input, textarea, dialog, [data-tabs]';

export const ParticleCanvas: React.FC<Props> = ({ started, dark, word, onLoad }) => {
    const host = useRef<HTMLDivElement>(null);
    const field = useRef<ParticleField | null>(null);
    const begin = useRef(0);

    if (started && !begin.current) begin.current = performance.now();

    useEffect(() => {
        // El canvas se crea acá adentro para que cada montaje tenga su propio contexto WebGL.
        const canvas = document.createElement('canvas');
        host.current!.append(canvas);
        // Sin WebGL (o si falla en el camino) queda la foto, y la página sigue igual.
        const showPhoto = () => {
            canvas.remove();
            document.documentElement.classList.add('no-gl');
            onLoad();
        };
        let f: ParticleField;
        try {
            f = new ParticleField(canvas);
        } catch {
            showPhoto();
            return;
        }
        field.current = f;
        let loaded = false;
        let alive = true;
        f.setDark(document.documentElement.dataset.theme === 'dark');
        Promise.all([f.load(portrait), document.fonts.load('900 100px "Archivo Variable"')])
            .then(() => {
                if (!alive) return;
                writeWord();
                loaded = true;
                onLoad();
            })
            .catch(() => alive && showPhoto());
        canvas.addEventListener('webglcontextlost', () => alive && showPhoto());

        let force = 0;
        const stop = onFrame((time) => {
            const face = document.getElementById('retrato')?.getBoundingClientRect();
            const end = document.getElementById('contacto')?.getBoundingClientRect();
            const target = document.getElementById('palabra')?.getBoundingClientRect();
            const cover = document.getElementById('trayectoria')?.getBoundingClientRect();
            if (!face || !end || !target || !cover) return;
            const vh = window.innerHeight;
            const atTop = cover.top > 0;
            const atEnd = end.top < vh && end.bottom > 0;
            if (!loaded || !begin.current || (!atTop && !atEnd)) {
                f.clear();
                return;
            }
            let morph = smooth(0.05, 0.92, scroll.y / vh);
            if (atEnd) morph = 1.0001 + clamp((vh - end.top) / (vh * 0.85)) * 0.9999;
            if (reduced) morph = atEnd ? 2 : 0;
            const wants = pointer.inside && !reduced ? 0.55 + clamp(pointer.speed / 30) * 0.75 : 0;
            force = lerp(force, wants, 0.09);
            f.draw({
                time: reduced ? 4000 : time,
                scroll: scroll.y,
                intro: reduced ? 1 : clamp((time - begin.current) / 2100),
                morph,
                papers: !reduced,
                face: { x: face.left + face.width / 2, y: face.top + face.height / 2, w: face.width, h: face.height },
                word: { x: target.left + target.width / 2, y: target.top + target.height / 2, w: target.width },
                mouse: { x: pointer.x, y: pointer.y, nx: pointer.nx, ny: pointer.ny, force },
            });
        });

        const ro = new ResizeObserver(() => {
            f.resize();
            if (loaded) writeWord();
        });
        ro.observe(canvas);
        const click = (e: PointerEvent) => {
            if (!reduced && !(e.target as Element).closest?.(CONTROLS)) f.click(e.clientX, e.clientY, performance.now());
        };
        window.addEventListener('pointerdown', click, { passive: true });
        return () => {
            alive = false;
            stop();
            ro.disconnect();
            window.removeEventListener('pointerdown', click);
            f.destroy();
            canvas.remove();
            field.current = null;
        };
    }, []);

    const writeWord = () => {
        const width = document.getElementById('palabra')?.clientWidth;
        if (width) field.current?.setWord(host.current!.dataset.word!, width);
    };

    useEffect(() => {
        document.fonts.load('900 100px "Archivo Variable"').then(writeWord);
    }, [word]);

    // En el mismo render que cambia el tema, para que la transición capture los puntos nuevos.
    React.useLayoutEffect(() => field.current?.setDark(dark), [dark]);

    return <div ref={host} className="dots" data-word={word} aria-hidden="true" />;
};
