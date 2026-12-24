import { Language } from '../../../context/LanguageContext';

export interface EducationItem {
    title: string;
    institution: string;
    period: string;
}

export interface Course {
    name: string;
    inst: string;
}

const educationEs: EducationItem[] = [
    { title: 'Técnico Superior en Programación', institution: 'TECLAB', period: '2024 – 2026, finalizado' },
    { title: 'Máster en Desarrollo Full Stack', institution: 'ConquerBlocks', period: '2024 – actualidad' },
    { title: 'Secundario completo', institution: '', period: '2009 – 2014' },
];

const educationEn: EducationItem[] = [
    { title: 'Higher Technical Degree in Programming', institution: 'TECLAB', period: '2024 – 2026, completed' },
    { title: 'Master in Full Stack Development', institution: 'ConquerBlocks', period: '2024 – present' },
    { title: 'High school diploma', institution: '', period: '2009 – 2014' },
];

const courses = (lang: Language): Course[] => [
    { name: lang === 'en' ? 'Full Stack Development' : 'Desarrollo Full Stack', inst: 'Mundos E' },
    { name: 'JavaScript', inst: 'CoderHouse' },
    { name: 'React JS', inst: 'CoderHouse' },
    { name: lang === 'en' ? 'React Master' : 'Máster en React', inst: 'Udemy' },
    { name: 'Python / Django', inst: 'ConquerBlocks' },
    { name: 'SQL & MySQL', inst: 'ConquerBlocks' },
    { name: 'N8N Automation', inst: lang === 'en' ? 'Self-taught' : 'Autodidacta' },
    { name: 'Soft Skills', inst: 'ConquerBlocks' },
    { name: lang === 'en' ? 'Advanced CSS' : 'CSS avanzado', inst: 'ConquerBlocks' },
    { name: 'Python', inst: 'ConquerBlocks' },
    { name: lang === 'en' ? 'Advanced Python' : 'Python avanzado', inst: 'ConquerBlocks' },
    { name: lang === 'en' ? 'Advanced React' : 'React avanzado', inst: 'ConquerBlocks' },
    { name: 'WordPress', inst: 'ConquerBlocks' },
    { name: 'TypeScript', inst: 'ConquerBlocks' },
    { name: 'Streamlit', inst: 'ConquerBlocks' },
];

export const getEducation = (lang: Language) => (lang === 'en' ? educationEn : educationEs);
export const getCourses = courses;
