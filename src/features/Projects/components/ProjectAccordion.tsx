import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import React, { useState } from 'react';
import { useCopy } from '../../../content/copy';
import { WideLabel } from '../../../ui/WideLabel';
import { Project } from '../services/projectsData';
import { ProjectInfo } from './ProjectInfo';

/** Teléfono: los mismos títulos, cada uno abre su lámina. Abrir uno no cierra otro, así la página no salta. */
export const ProjectAccordion: React.FC<{ projects: Project[] }> = ({ projects }) => {
    const { t } = useCopy();
    const [open, setOpen] = useState([projects[0].id]);
    const toggle = (id: number) => setOpen((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
    return (
        <ul className="folds">
            {projects.map((p) => {
                const isOpen = open.includes(p.id);
                return (
                    <li key={p.id} className={isOpen ? 'is-open' : ''}>
                        <h3>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={`lamina-${p.id}`}
                                onClick={() => toggle(p.id)}
                            >
                                <WideLabel>{p.title}</WideLabel>
                            </button>
                        </h3>
                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <m.div
                                    id={`lamina-${p.id}`}
                                    className="folds__panel"
                                    initial={{ height: 0 }}
                                    animate={{ height: 'auto' }}
                                    exit={{ height: 0 }}
                                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <p className="folds__kind">{p.kind}</p>
                                    <img
                                        className="printed"
                                        src={p.image}
                                        alt={`${t.projects.shot} ${p.title}`}
                                        style={{ objectPosition: `${(p.focus ?? 0.5) * 100}% 0` }}
                                        width="1600"
                                        height="900"
                                        loading="lazy"
                                    />
                                    <ProjectInfo project={p} />
                                </m.div>
                            )}
                        </AnimatePresence>
                    </li>
                );
            })}
        </ul>
    );
};
