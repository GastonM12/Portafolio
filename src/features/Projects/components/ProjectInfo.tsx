import React from 'react';
import { Project } from '../services/projectsData';

export const ProjectInfo: React.FC<{ project: Project }> = ({ project }) => (
    <div className="project">
        <div>
            <p className="project__text">{project.description}</p>
            <ul className="project__tags">
                {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                ))}
            </ul>
        </div>
        <div className="project__links">
            {project.links.map((link) => (
                <a key={link.url} className="button fill" href={link.url} target="_blank" rel="noreferrer">
                    <span>{link.label}</span>
                </a>
            ))}
        </div>
    </div>
);
