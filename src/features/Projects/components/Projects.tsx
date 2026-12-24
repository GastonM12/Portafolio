import React from 'react';
import { useCopy } from '../../../content/copy';
import { useMedia } from '../../../lib/useMedia';
import { Edge } from '../../../ui/Edge';
import { FitText } from '../../../ui/FitText';
import { contact } from '../../Contact/services/contactData';
import { getProjectsData } from '../services/projectsData';
import { ProjectAccordion } from './ProjectAccordion';
import { ProjectTabs } from './ProjectTabs';

export const Projects: React.FC = () => {
    const { t, language } = useCopy();
    const wide = useMedia('(min-width: 1000px)');
    const projects = getProjectsData(language);
    return (
        <section id="proyectos" className="projects sheet--red">
            <Edge />
            <FitText as="h2" plate size={(w) => w * 0.13} className="projects__title">
                {t.projects.title}
            </FitText>
            {wide ? <ProjectTabs projects={projects} /> : <ProjectAccordion projects={projects} />}
            <a className="biglink" href={contact.github.url} target="_blank" rel="noreferrer">
                {t.projects.all}
            </a>
        </section>
    );
};
