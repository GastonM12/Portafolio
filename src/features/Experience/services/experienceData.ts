import { Language } from '../../../context/LanguageContext';

export type JobVisual = 'fleet' | 'latency' | 'score' | 'blocks';

export interface ExperienceItem {
    id: number;
    company: string;
    role: string;
    date: string;
    place: string;
    items: string[];
}

/** Ilustración animada de cada puesto, por id. */
export const jobVisuals: Record<number, JobVisual> = { 1: 'fleet', 2: 'latency', 3: 'score', 4: 'blocks' };

const experienceDataEs: ExperienceItem[] = [
    {
        id: 1,
        company: "GIAMA",
        role: "Desarrollador Full Stack",
        date: "Junio 2026 – Actualidad",
        place: "Santa Fe, Argentina",
        items: [
            "Desarrollo, mantenimiento y optimización de módulos integrales para gestión de flotas vehiculares con <strong>React</strong> y <strong>Node.js</strong> (ciclo completo hasta remitos automatizados).",
            "Implementación de pipelines de procesamiento y carga masiva de datos (+10.000 registros semanales) en Excel, automatizando conciliación de telepases e infracciones.",
            "Desarrollo de facturación electrónica y cuentas corrientes con integración fluida al ERP contable <strong>PA6</strong>.",
            "Gestión de infraestructura cloud en <strong>AWS</strong>, asegurando un 99.9% de uptime para servicios y aplicaciones productivas.",
            "Liderazgo en análisis de requerimientos técnicos y soporte de incidencias complejas en producción a clientes estratégicos."
        ],
    },
    {
        id: 2,
        company: "Cyberarg",
        role: "Desarrollador Backend",
        date: "Agosto 2025 – Actualidad",
        place: "Remoto",
        items: [
            "Diseño de arquitecturas backend escalables en <strong>PHP</strong> y <strong>Laravel</strong> para APIs RESTful de alto rendimiento.",
            "Modelado y optimización de bases de datos en <strong>MySQL</strong>, reduciendo tiempos de respuesta un 40% en operaciones de alto tráfico.",
            "Estandarización de flujos de trabajo con <strong>Docker</strong> y Docker Compose para paridad total local/producción.",
            "Automatización de procesos fiscales integrando Web Services de <strong>AFIP/ARCA</strong> (validación en tiempo real y cálculo de retenciones: Ganancias, ARBA, AGIP).",
            "Desarrollo de sistemas de control de inventario con trazabilidad del 100% de movimientos logísticos entre depósitos."
        ],
    },
    {
        id: 3,
        company: "Ray",
        role: "Desarrollador Full Stack (Pasantía)",
        date: "Enero 2026 – Abril 2026",
        place: "Remoto",
        items: [
            "Construcción de interfaces modulares y altamente responsivas con <strong>Next.js</strong> y <strong>React.js</strong>, enfocadas en conversión y retención.",
            "Implementación de Server-Side Rendering (<strong>SSR</strong>), logrando optimizar métricas Core Web Vitals a puntajes > 90 en Lighthouse.",
            "Integración de soluciones de IA con agentes conversacionales y chatbots dinámicos para resolver el 80% de consultas iniciales.",
            "Aplicación de mejores prácticas de SEO técnico, aumentando la visibilidad orgánica de las plataformas."
        ],
    },
    {
        id: 4,
        company: "Global Crew",
        role: "Desarrollador Frontend",
        date: "Agosto 2025 – Diciembre 2025",
        place: "Remoto",
        items: [
            "Desarrollo de componentes reutilizables en <strong>React.js</strong>, priorizando mantenibilidad del código y experiencia de usuario.",
            "Gestión de estados complejos de la aplicación utilizando <strong>Redux</strong> y Context API para consistencia de datos.",
            "Colaboración en entornos ágiles (<strong>Scrum</strong>) con Git y GitLab para control de versiones y despliegue continuo."
        ],
    }
];

const experienceDataEn: ExperienceItem[] = [
    {
        id: 1,
        company: "GIAMA",
        role: "Full Stack Developer",
        date: "June 2026 – Present",
        place: "Santa Fe, Argentina",
        items: [
            "Developed, maintained, and optimized end-to-end fleet management modules with <strong>React</strong> and <strong>Node.js</strong> (full lifecycle up to automated dispatch manifests).",
            "Implemented high-throughput bulk data processing pipelines (+10,000 weekly records) in Excel, automating tollway and traffic violation reconciliation.",
            "Engineered electronic invoicing and accounts receivable integrated seamlessly into the <strong>PA6</strong> accounting ERP.",
            "Managed cloud infrastructure on <strong>AWS</strong>, ensuring 99.9% uptime for critical production workloads.",
            "Led technical requirements analysis and handled production issue resolution for strategic clients."
        ],
    },
    {
        id: 2,
        company: "Cyberarg",
        role: "Backend Developer",
        date: "August 2025 – Present",
        place: "Remote",
        items: [
            "Designed scalable backend architectures in <strong>PHP</strong> and <strong>Laravel</strong> for high-performance RESTful APIs.",
            "Modeled and optimized <strong>MySQL</strong> databases, reducing response times by 40% under high concurrency.",
            "Standardized developer workflows with <strong>Docker</strong> and Docker Compose for 100% dev/prod parity.",
            "Automated fiscal tax workflows with <strong>AFIP/ARCA</strong> Web Services (real-time validation and automated withholding calculations).",
            "Engineered inventory and warehouse tracking systems guaranteeing 100% logistic movement traceability."
        ],
    },
    {
        id: 3,
        company: "Ray",
        role: "Full Stack Developer (Intern)",
        date: "January 2026 – April 2026",
        place: "Remote",
        items: [
            "Built modular, responsive user interfaces with <strong>Next.js</strong> and <strong>React.js</strong> focused on user conversion and retention.",
            "Implemented Server-Side Rendering (<strong>SSR</strong>), achieving Lighthouse Core Web Vitals scores above 90.",
            "Integrated conversational AI agents and dynamic chatbots, automating resolution for 80% of incoming customer requests.",
            "Executed technical SEO best practices, driving organic search visibility for deployed platforms."
        ],
    },
    {
        id: 4,
        company: "Global Crew",
        role: "Frontend Developer",
        date: "August 2025 – December 2025",
        place: "Remote",
        items: [
            "Developed reusable UI components in <strong>React.js</strong>, emphasizing clean maintainability and smooth user experience.",
            "Architected complex application state using <strong>Redux</strong> and Context API for rigorous data consistency.",
            "Collaborated within agile <strong>Scrum</strong> teams using Git and GitLab for continuous integration and delivery."
        ],
    }
];

export const getExperienceData = (lang: Language = 'es') => (lang === 'en' ? experienceDataEn : experienceDataEs);
