import { Language } from '../../../context/LanguageContext';

export type StackGroup = 'front' | 'back' | 'data' | 'tools';

export const getGroups = (lang: Language): { id: StackGroup; label: string }[] => [
    { id: 'front', label: 'Frontend' },
    { id: 'back', label: lang === 'en' ? 'Backend & APIs' : 'Backend y APIs' },
    { id: 'data', label: lang === 'en' ? 'Databases & cloud' : 'Bases de datos y cloud' },
    { id: 'tools', label: lang === 'en' ? 'Tools & DevOps' : 'Herramientas y DevOps' },
];

const byGroup: Record<StackGroup, string[]> = {
    front: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Redux', 'JavaScript', 'HTML5', 'CSS3', 'Tauri'],
    back: ['Python', 'Django', 'Node.js', 'PHP', 'Laravel', 'Express'],
    data: ['PostgreSQL', 'MySQL', 'MongoDB', 'Firebase', 'AWS', 'Docker'],
    tools: ['Git', 'GitHub', 'N8N', 'Linux', 'Postman', 'Vercel'],
};

export const tools = (Object.keys(byGroup) as StackGroup[]).flatMap((group) =>
    byGroup[group].map((name) => ({ name, group })),
);
