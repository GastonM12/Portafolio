import React, { useEffect, useRef } from 'react';
import { useCopy } from '../../../content/copy';
import { clamp, reduced, useFrame } from '../../../lib/frame';
import { Edge } from '../../../ui/Edge';
import { FitText } from '../../../ui/FitText';
import { ExperienceItem, getExperienceData, jobVisuals } from '../services/experienceData';
import { Blocks } from './Blocks';
import { Fleet } from './Fleet';
import { Latency } from './Latency';
import { Score } from './Score';

const papers = ['sheet--celeste', 'sheet--red', 'sheet--paper', 'sheet--deep'];

const Visual: React.FC<{ id: number }> = ({ id }) => {
    const { visuals } = useCopy().t;
    const kind = jobVisuals[id];
    if (kind === 'fleet') return <Fleet label={visuals.fleet} />;
    if (kind === 'latency') return <Latency label={visuals.latency} before={visuals.before} after={visuals.after} />;
    if (kind === 'score') return <Score label={visuals.score} />;
    return <Blocks label={visuals.blocks} />;
};

/** `<strong>` es la única etiqueta que traen los textos. */
const Rich: React.FC<{ text: string }> = ({ text }) => (
    <>{text.split(/<\/?strong>/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>
);

const Poster: React.FC<{ job: ExperienceItem; index: number }> = ({ job, index }) => (
    <li className="poster">
        <article className={`poster__sheet ${papers[index % papers.length]}`} aria-label={job.company}>
            <FitText as="h3" size={(w) => w * 0.17} max={330} echo={job.company.length < 4 ? 2 : 0} className="poster__name">
                {job.company}
            </FitText>
            <div className="poster__body">
                <div>
                    <p className="poster__role">{job.role}</p>
                    <p className="poster__when">
                        {job.date} <span>{job.place}</span>
                    </p>
                    <ul>
                        {job.items.map((item) => (
                            <li key={item}>
                                <Rich text={item} />
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="poster__visual">
                    <Visual id={job.id} />
                </div>
            </div>
        </article>
    </li>
);

/** Una pared de afiches: cada trabajo se pega encima del anterior. */
export const Experience: React.FC = () => {
    const { t, language } = useCopy();
    const list = useRef<HTMLOListElement>(null);
    const tops = useRef<number[]>([]);

    // Cada afiche se frena donde entra completo: si es más alto que la pantalla, recién cuando se vio el final.
    useEffect(() => {
        const cards = [...list.current!.children] as HTMLElement[];
        const contents = cards.map((card) => [...card.firstElementChild!.children] as HTMLElement[]);
        const measure = () => {
            // Todos miden como el más alto, así cada uno tapa por completo al anterior.
            const last = (els: HTMLElement[]) => els[els.length - 1];
            const inner = contents.map((els) => last(els).offsetHeight + els[0].offsetHeight);
            list.current!.style.setProperty('--content', `${Math.max(...inner)}px`);
            const height = cards[0].offsetHeight;
            tops.current = cards.map((_, i) => Math.min(66 + i * 9, window.innerHeight - height - 14));
            cards.forEach((card, i) => (card.style.top = `${tops.current[i]}px`));
        };
        const ro = new ResizeObserver(measure);
        contents.flat().forEach((el) => ro.observe(el));
        window.addEventListener('resize', measure);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, []);

    useFrame(list, () => {
        if (reduced) return;
        const vh = window.innerHeight;
        const cards = [...list.current!.children] as HTMLElement[];
        const ys = cards.map((card) => card.getBoundingClientRect().top);
        cards.forEach((card, i) => {
            const side = i % 2 ? -1 : 1;
            const enter = clamp((ys[i] - tops.current[i]) / vh);
            const covered = i < cards.length - 1 ? clamp(1 - (ys[i + 1] - tops.current[i + 1]) / (vh * 0.9)) : 0;
            const turn = side * (enter * 7 - covered * 2.4 + 0.5);
            (card.firstElementChild as HTMLElement).style.transform =
                `translateY(${(enter * 40).toFixed(1)}px) rotate(${turn.toFixed(3)}deg) scale(${(1 - covered * 0.05).toFixed(4)})`;
        });
    });

    return (
        <section id="trayectoria" className="experience sheet--wall">
            <Edge />
            <FitText as="h2" plate size={(w) => w * 0.3} className="experience__title">
                {t.experience.title}
            </FitText>
            <ol ref={list} className="experience__wall">
                {getExperienceData(language).map((job, i) => (
                    <Poster key={job.id} job={job} index={i} />
                ))}
            </ol>
        </section>
    );
};
