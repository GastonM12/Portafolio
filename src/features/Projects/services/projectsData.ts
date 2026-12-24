import { Language } from '../../../context/LanguageContext';

import facebookImage from '../../../assets/projects/facebook.webp';
import instagramImage from '../../../assets/projects/instagram.webp';
import mundosEImage from '../../../assets/projects/mundose.webp';
import ecommerceImage from '../../../assets/projects/ecommerce.webp';
import barberiaImage from '../../../assets/projects/barberia.webp';
import blogImage from '../../../assets/projects/blog.webp';
import scaleLinkImage from '../../../assets/projects/scalelink.webp';
import chatImage from '../../../assets/projects/chat.webp';
import movieImage from '../../../assets/projects/peliculas.webp';
import portfolioImage from '../../../assets/projects/portfolio.webp';
import { cover as reosImage, sites as reosSites } from '../../Reos/services/reosData';

export interface Project {
    id: number;
    title: string;
    description: string;
    tags: string[];
    links: { label: string; url: string }[];
    image: string;
    /** Qué parte del ancho importa al recortar la captura: 0 izquierda, 1 derecha. Sin dato, el centro. */
    focus?: number;
    kind: string;
}

export const getProjectsData = (lang: Language = 'es'): Project[] => [
    {
        id: 11,
        title: "REOS",
        description: lang === 'en'
            ? "My own SaaS for neighborhood shops: a desktop till, invoicing with ARCA, Mercado Pago, WhatsApp, scales, thermal receipts, an online store and a phone panel. It already has a customer. The code is private."
            : "Mi propio SaaS para comercios de barrio: caja de escritorio, facturas con ARCA, Mercado Pago, WhatsApp, balanzas, tickets térmicos, tienda online y panel en el celular. Ya tiene cliente. El código es privado.",
        tags: ["TypeScript", "Next.js", "Tauri", "Express", "PostgreSQL"],
        links: reosSites,
        image: reosImage,
        focus: 0,
        kind: lang === 'en' ? "My own SaaS" : "SaaS propio"
    },
    {
        id: 8,
        title: "MundosE Platform",
        description: lang === 'en'
            ? "Comprehensive platform with decoupled architecture. Modern frontend and robust backend for educational data management."
            : "Plataforma integral con arquitectura separada. Frontend moderno y Backend robusto para gestión de datos.",
        tags: ["React", "Node.js", "Full Stack"],
        links: [
            { label: "Frontend Repo", url: "https://github.com/GastonM12/Proyecto-MundosE" },
            { label: "Backend Repo", url: "https://github.com/GastonM12/pin-mundosE" }
        ],
        image: mundosEImage,
        focus: 0.1,
        kind: lang === 'en' ? "Education Platform" : "Plataforma Educativa"
    },
    {
        id: 1,
        title: "Facebook Clone",
        description: lang === 'en'
            ? "Full-featured social network clone. Decoupled architecture with React frontend and RESTful backend API."
            : "Réplica completa de la red social. Arquitectura desacoplada con Frontend en React y Backend API RESTful.",
        tags: ["React", "Redux", "Tailwind CSS", "Node.js", "Python"],
        links: [
            { label: "Frontend Repo", url: "https://github.com/GastonM12/RedSocial" },
            { label: "Backend API Repo", url: "https://github.com/GastonM12/api-red-social-fb" }
        ],
        image: facebookImage,
        kind: lang === 'en' ? "Social Network V2" : "Red Social V2"
    },
    {
        id: 6,
        title: "Instagram Clone",
        description: lang === 'en'
            ? "Functional Instagram clone featuring news feed, user profiles, and interactive like & comment system."
            : "Clon funcional de Instagram. Feed de noticias, perfiles de usuario, y sistema de likes y comentarios.",
        tags: ["Python", "Django", "SQLite", "Bootstrap"],
        links: [
            { label: lang === 'en' ? "View Code" : "Ver Código", url: "https://github.com/GastonM12/RedSocialInstagram" }
        ],
        image: instagramImage,
        kind: "Social Media"
    },
    {
        id: 10,
        title: lang === 'en' ? "This portfolio" : "Este portafolio",
        description: lang === 'en'
            ? "This very site. A portrait made of nearly 32,000 WebGL dots, variable type that reacts to the cursor, and real physics. No template."
            : "Este mismo sitio. Un retrato de casi 32.000 puntos en WebGL, tipografía variable que reacciona al mouse y física real. Sin plantillas.",
        tags: ["React", "TypeScript", "WebGL", "Matter.js"],
        links: [
            { label: lang === 'en' ? "View Code" : "Ver Código", url: "https://github.com/GastonM12/Portafolio" }
        ],
        image: portfolioImage,
        kind: lang === 'en' ? "Personal Brand" : "Marca Personal"
    },
    {
        id: 2,
        title: "Ecommerce Platform",
        description: lang === 'en'
            ? "E-commerce platform with real-time product inventory and persistent shopping cart."
            : "Plataforma de comercio electrónico con gestión de productos en tiempo real y carrito de compras persistente.",
        tags: ["React", "Firebase", "Vite", "Context API"],
        links: [
            { label: lang === 'en' ? "View Code" : "Ver Código", url: "https://github.com/GastonM12/Ecommerce" }
        ],
        image: ecommerceImage,
        focus: 0,
        kind: "Full Stack"
    },
    {
        id: 7,
        title: "Barber Shop Site",
        description: lang === 'en'
            ? "Modern landing page for barber shop. Responsive layout, style gallery, and interactive contact section."
            : "Landing page moderna para barbería. Diseño responsive, galería de estilos y sección de contacto.",
        tags: ["HTML5", "CSS3", "Responsive Design"],
        links: [
            { label: lang === 'en' ? "View Code" : "Ver Código", url: "https://github.com/GastonM12/Barberia" }
        ],
        image: barberiaImage,
        focus: 0.8,
        kind: lang === 'en' ? "Web Design" : "Diseño Web"
    },
    {
        id: 3,
        title: "Movie API REST",
        description: lang === 'en'
            ? "RESTful API documented with Swagger. JWT authentication, relational models, and query optimization."
            : "API RESTful documentada con Swagger. Autenticación JWT, modelos relacionales y optimización de consultas.",
        tags: ["Python", "Django REST", "Swagger", "PostgreSQL"],
        links: [
            { label: lang === 'en' ? "View Code" : "Ver Código", url: "https://github.com/GastonM12/api-peliculas-con-django-rest" }
        ],
        image: movieImage,
        kind: "Backend API"
    },
    {
        id: 4,
        title: "Real-time Chat",
        description: lang === 'en'
            ? "Instant messaging application with bidirectional real-time communication. Chat rooms and concurrent users."
            : "Aplicación de mensajería instantánea con comunicación bidireccional en tiempo real. Salas de chat y usuarios simultáneos.",
        tags: ["Node.js", "Socket.IO", "Express", "Vanilla JS"],
        links: [
            { label: lang === 'en' ? "View Code" : "Ver Código", url: "https://github.com/GastonM12/Chat-" }
        ],
        image: chatImage,
        kind: "Socket.IO"
    },
    {
        id: 9,
        title: "ScaleLink",
        description: lang === 'en'
            ? "Modern platform built with React and Vite. Focused on high scalability and performance."
            : "Plataforma moderna desarrollada con React y Vite. Enfocada en la escalabilidad y rendimiento.",
        tags: ["React", "Vite", "Frontend"],
        links: [
            { label: lang === 'en' ? "View Code" : "Ver Código", url: "https://github.com/GastonM12/ScaleLink" }
        ],
        image: scaleLinkImage,
        focus: 0.4,
        kind: "SaaS Platform"
    },
    {
        id: 5,
        title: "Personal Blog API",
        description: lang === 'en'
            ? "Content management system for personal blog. RESTful API for articles, image management, and database persistence."
            : "Sistema de gestión de contenidos para blog personal. API RESTful para artículos, gestión de imágenes y base de datos.",
        tags: ["React", "Node.js", "Express", "MongoDB"],
        links: [
            { label: "Frontend Repo", url: "https://github.com/GastonM12/Blog" },
            { label: "Backend API Repo", url: "https://github.com/GastonM12/api-blog" }
        ],
        image: blogImage,
        kind: "Full Stack MERN"
    }
];
