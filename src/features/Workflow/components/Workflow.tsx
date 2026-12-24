import React, { useEffect, useRef, useState } from 'react';
import image from '../../../assets/reos/mostrador-entero.webp';
import { useCopy } from '../../../content/copy';
import { chase, clamp, lerp, reduced, smooth, useFrame } from '../../../lib/frame';
import { HalftonePrint } from '../../../lib/HalftonePrint';
import { Edge } from '../../../ui/Edge';
import { getWorkflowSteps } from '../services/workflowData';

/** Puntos por línea al empezar cada paso; el último ya es la foto. */
const SCREENS = [11, 26, 64, 150];

/** Una captura que arranca como un manchón de puntos y termina siendo el producto. */
export const Workflow: React.FC = () => {
    const { t, language } = useCopy();
    const body = useRef<HTMLDivElement>(null);
    const host = useRef<HTMLDivElement>(null);
    const steps = useRef<HTMLOListElement>(null);
    const count = useRef<HTMLSpanElement>(null);
    const print = useRef<HalftonePrint | null>(null);
    const at = useRef(reduced ? 1 : 0);
    const [current, setCurrent] = useState(0);
    const list = getWorkflowSteps(language);

    useEffect(() => {
        let ro: ResizeObserver | undefined;
        const canvas = document.createElement('canvas');
        const io = new IntersectionObserver(
            ([e]) => {
                if (!e.isIntersecting) return;
                io.disconnect();
                host.current!.append(canvas);
                try {
                    print.current = new HalftonePrint(canvas, [image], () => canvas.classList.add('is-ready'), [0]);
                } catch {
                    canvas.remove();
                    return;
                }
                ro = new ResizeObserver(() => print.current?.resize());
                ro.observe(canvas);
            },
            { rootMargin: '60% 0px' },
        );
        io.observe(host.current!);
        return () => {
            io.disconnect();
            ro?.disconnect();
            print.current?.destroy();
            print.current = null;
            canvas.remove();
        };
    }, []);

    useFrame(body, (_, dt) => {
        const items = [...steps.current!.children].map((el) => el.getBoundingClientRect());
        const line = window.innerHeight * 0.62;
        const active = clamp(items.filter((r) => r.top < line).length - 1, 0, items.length - 1);
        if (active !== current) setCurrent(active);

        const goal = clamp((line - items[0].top) / (items[items.length - 1].top + items[items.length - 1].height * 0.55 - items[0].top));
        at.current = reduced ? 1 : chase(at.current, goal, 0.14, dt);
        const p = at.current;
        // Entre paso y paso la trama se afina de forma pareja a la vista: escala logarítmica.
        const k = clamp(p / 0.82) * (SCREENS.length - 1);
        const i = Math.min(SCREENS.length - 2, Math.floor(k));
        const dots = Math.exp(lerp(Math.log(SCREENS[i]), Math.log(SCREENS[i + 1]), k - i));
        const sharp = smooth(0.8, 0.97, p);
        print.current?.draw({ from: 0, to: 0, t: 0, cell: 1 / dots, sharp, top: true });

        const box = host.current!;
        const lines = lerp(dots, 1400, sharp * sharp);
        const total = Math.round((lines * lines * box.clientHeight) / box.clientWidth);
        if (count.current) count.current.textContent = new Intl.NumberFormat(language === 'es' ? 'es-AR' : 'en-US').format(total);
    });

    return (
        <section id="proceso" className="workflow sheet--celeste">
            <Edge />
            <h2 className="workflow__title">{t.workflow.title}</h2>
            <div ref={body} className="workflow__body">
                <figure className="workflow__print">
                    <div ref={host} className="workflow__plate">
                        <img src={image} alt={t.workflow.alt} width="1400" height="1050" loading="lazy" />
                    </div>
                    <figcaption>
                        <strong>
                            <span ref={count}>0</span> {t.workflow.dots}
                        </strong>
                        <span>{t.workflow.caption}</span>
                    </figcaption>
                </figure>
                <ol ref={steps} className="workflow__steps">
                    {list.map((step, i) => (
                        <li key={step.title} className={i <= current ? 'is-on' : ''}>
                            <h3>{step.title}</h3>
                            <p>{step.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};
