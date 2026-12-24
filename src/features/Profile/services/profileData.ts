import { Language } from '../../../context/LanguageContext';

export type Chip = 'photo' | 'truck' | 'invoice' | 'stock' | 'tax';

export interface Word {
    text: string;
    /** Viñeta animada que va pegada a la palabra, y la puntuación que la sigue. */
    chip?: Chip;
    after?: string;
}

/** El texto se escribe corrido; `palabra{viñeta},` le pega una viñeta a esa palabra. */
const text: Record<Language, string> = {
    es: 'Soy Gaston{photo}, desarrollador full stack. Hago los sistemas que una empresa usa todos los días: flotas{truck}, facturas{invoice}, stock{stock} e impuestos{tax}. React y Next.js para lo que se ve. Node.js, Laravel, MySQL y AWS para lo que no.',
    en: 'I’m Gaston{photo}, a full stack developer. I build the systems a company runs on every day: fleets{truck}, invoices{invoice}, stock{stock} and taxes{tax}. React and Next.js for what you see. Node.js, Laravel, MySQL and AWS for what you don’t.',
};

export const getStatement = (lang: Language): Word[] =>
    text[lang].split(' ').map((raw) => {
        const [, word, chip, after] = raw.match(/^([^{]+)(?:\{(\w+)\}(.*))?$/)!;
        return { text: word, chip: chip as Chip | undefined, after };
    });

export const getFigures = (lang: Language) =>
    lang === 'en'
        ? [
              { value: '+10,000', label: 'records processed every week', where: 'GIAMA' },
              { value: '−40%', label: 'MySQL response time', where: 'Cyberarg' },
              { value: '99.9%', label: 'uptime for services on AWS', where: 'GIAMA' },
              { value: '+90', label: 'Lighthouse score', where: 'Ray' },
          ]
        : [
              { value: '+10.000', label: 'registros procesados por semana', where: 'GIAMA' },
              { value: '−40%', label: 'de tiempo de respuesta en MySQL', where: 'Cyberarg' },
              { value: '99,9%', label: 'de uptime en servicios sobre AWS', where: 'GIAMA' },
              { value: '+90', label: 'puntos en Lighthouse', where: 'Ray' },
          ];
