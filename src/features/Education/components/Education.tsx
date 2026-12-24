import React from 'react';
import { useCopy } from '../../../content/copy';
import { Edge } from '../../../ui/Edge';
import { FitText } from '../../../ui/FitText';
import { getCourses, getEducation } from '../services/educationData';
import { Tapes } from './Tapes';

export const Education: React.FC = () => {
    const { t, language } = useCopy();
    const courses = getCourses(language);
    return (
        <section id="formacion" className="education sheet--wall">
            <Edge />
            <FitText as="h2" plate size={(w) => w * 0.17} className="education__title">
                {t.education.title}
            </FitText>
            <ul className="education__list">
                {getEducation(language).map((item) => (
                    <li key={item.title} className="fill">
                        <h3>{item.title}</h3>
                        <p>
                            {item.institution && <strong>{item.institution}</strong>}
                            {item.period}
                        </p>
                    </li>
                ))}
            </ul>
            <h3 className="sr-only">{t.education.courses}</h3>
            <ul className="sr-only">
                {courses.map((c) => (
                    <li key={c.name + c.inst}>
                        {c.name}, {c.inst}
                    </li>
                ))}
            </ul>
            <Tapes courses={courses} />
            <Edge bottom />
        </section>
    );
};
