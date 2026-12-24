import React, { useEffect, useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { reduced, useFrame } from '../../../lib/frame';
import { Edge } from '../../../ui/Edge';
import { FitText } from '../../../ui/FitText';
import { getGroups, StackGroup, tools } from '../services/stackData';
import type { Pile } from './Pile';

export const Stack: React.FC = () => {
    const { t, language } = useCopy();
    const box = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLUListElement>(null);
    const bar = useRef<HTMLDivElement>(null);
    const pile = useRef<Pile | null>(null);
    const [mode, setMode] = useState<'wait' | 'pile' | 'list'>(reduced ? 'list' : 'wait');
    const [group, setGroup] = useState<StackGroup | null>(null);

    // La física se baja un poco antes de llegar, y los calcos caen cuando la sección se ve.
    useEffect(() => {
        if (reduced) return;
        let alive = true;
        let ro: ResizeObserver | undefined;
        const near = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                near.disconnect();
                import('./Pile').catch(() => {});
            },
            { rootMargin: '120% 0px' },
        );
        near.observe(box.current!);
        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                io.disconnect();
                Promise.all([import('./Pile'), document.fonts.ready])
                    .then(([{ Pile }]) => {
                        if (!alive) return;
                        const items = [...list.current!.children] as HTMLElement[];
                        const shelf = () => bar.current!.offsetTop + bar.current!.offsetHeight + 28;
                        pile.current = new Pile(box.current!, items, shelf);
                        setMode('pile');
                        ro = new ResizeObserver(() => pile.current?.resize());
                        ro.observe(box.current!);
                    })
                    .catch(() => alive && setMode('list'));
            },
            { rootMargin: '0px 0px -25% 0px' },
        );
        io.observe(box.current!);
        return () => {
            alive = false;
            near.disconnect();
            io.disconnect();
            ro?.disconnect();
            pile.current?.destroy();
            pile.current = null;
        };
    }, []);

    useFrame(box, (_, dt) => pile.current?.update(dt));

    useEffect(() => pile.current?.gather(group), [group]);

    useEffect(() => {
        const el = list.current!;
        const at = (e: PointerEvent) => {
            const r = box.current!.getBoundingClientRect();
            return [e.clientX - r.left, e.clientY - r.top] as const;
        };
        const down = (e: PointerEvent) => {
            const item = (e.target as Element).closest('li');
            if (!item || e.button || !pile.current?.grab(item, ...at(e))) return;
            el.classList.add('is-grabbing');
            const move = (ev: PointerEvent) => pile.current?.drag(...at(ev));
            const up = () => {
                pile.current?.release();
                el.classList.remove('is-grabbing');
                window.removeEventListener('pointermove', move);
                window.removeEventListener('pointerup', up);
                window.removeEventListener('pointercancel', up);
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
            window.addEventListener('pointercancel', up);
        };
        el.addEventListener('pointerdown', down);
        return () => el.removeEventListener('pointerdown', down);
    }, []);

    return (
        <section id="herramientas" className="stack sheet--paper">
            <Edge />
            <div ref={box} className={`stack__box is-${mode}`}>
                <FitText as="h2" plate size={(w) => w * 0.2} className="stack__title">
                    {t.stack.title}
                </FitText>
                <div ref={bar} className="stack__bar">
                    <p>{reduced ? t.stack.hintStill : t.stack.hint}</p>
                    <div role="group" aria-label={t.stack.groups}>
                        {getGroups(language).map((g) => (
                            <button
                                key={g.id}
                                type="button"
                                className="button fill"
                                data-group={g.id}
                                aria-pressed={group === g.id}
                                onClick={() => setGroup(group === g.id ? null : g.id)}
                            >
                                <span>{g.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <ul ref={list} className="stack__pile" data-only={group ?? undefined}>
                    {tools.map((tool) => (
                        <li
                            key={tool.name}
                            className={tool.name.length < 4 ? 'is-round' : ''}
                            data-group={tool.group}
                            data-off={(group && group !== tool.group) || undefined}
                        >
                            {tool.name}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};
