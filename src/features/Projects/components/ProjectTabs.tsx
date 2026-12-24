import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import React, { useRef, useState } from 'react';
import { useCopy } from '../../../content/copy';
import { Stage } from '../../../ui/Stage';
import { WideLabel } from '../../../ui/WideLabel';
import { Project } from '../services/projectsData';
import { ProjectInfo } from './ProjectInfo';

/** Escritorio: índice de títulos a la izquierda, prensa a la derecha. */
export const ProjectTabs: React.FC<{ projects: Project[] }> = ({ projects }) => {
    const { t } = useCopy();
    const [active, setActive] = useState(0);
    const originY = useRef(0.5);
    const tabs = useRef<HTMLButtonElement[]>([]);
    const panel = useRef<HTMLDivElement>(null);
    const timer = useRef(0);
    const project = projects[active];

    const select = (i: number) => {
        const stage = panel.current!.firstElementChild!.getBoundingClientRect();
        const tab = tabs.current[i].getBoundingClientRect();
        originY.current = (tab.top + tab.height / 2 - stage.top) / stage.height;
        setActive(i);
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
        const last = projects.length - 1;
        const next = { ArrowDown: active === last ? 0 : active + 1, ArrowUp: active ? active - 1 : last, Home: 0, End: last }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        select(next);
        tabs.current[next].focus();
    };

    return (
        <div className="press">
            <div className="press__list" role="tablist" aria-label={t.projects.list} aria-orientation="vertical" onKeyDown={onKeyDown}>
                {projects.map((p, i) => (
                    <button
                        key={p.id}
                        ref={(el) => void (tabs.current[i] = el!)}
                        type="button"
                        role="tab"
                        id={`proyecto-${p.id}`}
                        aria-selected={i === active}
                        aria-controls="proyecto"
                        tabIndex={i === active ? 0 : -1}
                        onClick={() => select(i)}
                        onPointerEnter={(e) => {
                            // Una pausa mínima, para que cruzar la lista no dispare todos.
                            if (e.pointerType === 'mouse') timer.current = window.setTimeout(() => select(i), 80);
                        }}
                        onPointerLeave={() => window.clearTimeout(timer.current)}
                    >
                        <WideLabel>{p.title}</WideLabel>
                        <small>{p.kind}</small>
                    </button>
                ))}
            </div>
            <div ref={panel} id="proyecto" className="press__panel" role="tabpanel" aria-labelledby={`proyecto-${project.id}`}>
                <Stage plates={projects} active={active} originY={originY} alt={`${t.projects.shot} ${project.title}`} />
                <AnimatePresence mode="wait" initial={false}>
                    <m.div
                        key={project.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }}
                        exit={{ opacity: 0, y: -10, transition: { duration: 0.1 } }}
                    >
                        <ProjectInfo project={project} />
                    </m.div>
                </AnimatePresence>
            </div>
        </div>
    );
};
