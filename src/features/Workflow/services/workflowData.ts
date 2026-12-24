import { Language } from '../../../context/LanguageContext';

const steps = {
    es: [
        { title: 'Descubrimiento', text: 'Análisis profundo de requerimientos y definición estratégica del producto.' },
        { title: 'Arquitectura', text: 'Diseño de sistemas escalables, selección de stack y modelado de datos.' },
        { title: 'Desarrollo', text: 'Código limpio, modular y testable, con las mejores prácticas.' },
        { title: 'Despliegue', text: 'Configuración de CI/CD, optimización de rendimiento y monitoreo en producción.' },
    ],
    en: [
        { title: 'Discovery', text: 'In-depth requirements analysis and strategic product definition.' },
        { title: 'Architecture', text: 'Scalable system design, stack selection and data modeling.' },
        { title: 'Development', text: 'Clean, modular, testable code that follows best practices.' },
        { title: 'Deployment', text: 'CI/CD setup, performance tuning and production monitoring.' },
    ],
};

export const getWorkflowSteps = (lang: Language) => steps[lang];
