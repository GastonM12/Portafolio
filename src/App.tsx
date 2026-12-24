import { LazyMotion, MotionConfig } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { useCopy } from './content/copy';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Education } from './features/Education';
import { Experience } from './features/Experience';
import { Hero, ParticleCanvas } from './features/Hero';
import { Navbar } from './features/Navbar';
import { Preloader, skipsLoader } from './features/Preloader';
import { Profile } from './features/Profile';
import { Projects } from './features/Projects';
import { Stack } from './features/Stack';
import { Workflow } from './features/Workflow';
import { reduced, startMotion } from './lib/frame';
import { startInteractions } from './lib/interactions';

const loadFeatures = () => import('./lib/motionFeatures').then((f) => f.default);

const Page: React.FC = () => {
    const { t } = useCopy();
    const { theme } = useTheme();
    const [loaded, setLoaded] = useState(false);
    const [loader] = useState(() => !skipsLoader());
    const [torn, setTorn] = useState(false);
    const started = loaded && (torn || !loader);

    useEffect(() => {
        const stopMotion = startMotion();
        const stopInteractions = startInteractions();
        return () => {
            stopInteractions();
            stopMotion();
        };
    }, []);

    return (
        <>
            <a className="skip" href="#contenido">
                {t.skip}
            </a>
            {loader && <Preloader loaded={loaded} onTear={() => setTorn(true)} />}
            <Navbar />
            <ParticleCanvas started={started} dark={theme === 'dark'} word={t.contact.word} onLoad={() => setLoaded(true)} />
            <main id="contenido">
                <Hero started={started} />
                <Profile />
                <Experience />
                <Projects />
                <Stack />
                <Workflow />
                <Education />
                <section id="contacto" style={{ height: '120vh', position: 'relative' }}>
                    <div id="palabra" style={{ width: '80%', margin: '0 auto', height: '40vh' }} />
                </section>
            </main>
        </>
    );
};

const App: React.FC = () => (
    <LanguageProvider>
        <ThemeProvider>
            <LazyMotion features={loadFeatures} strict>
                <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
                    <Page />
                </MotionConfig>
            </LazyMotion>
        </ThemeProvider>
    </LanguageProvider>
);

export default App;
