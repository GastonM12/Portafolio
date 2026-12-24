import React, { useRef } from 'react';
import { clamp, reduced, useFrame } from '../../../lib/frame';
import { Course } from '../services/educationData';

/**
 * Dos cintas cruzadas con los cursos. Solo se mueven con el scroll y van
 * exactamente de la primera palabra a la última, así se llega a leer todo.
 */
export const Tapes: React.FC<{ courses: Course[] }> = ({ courses }) => {
    const ref = useRef<HTMLDivElement>(null);
    const half = Math.ceil(courses.length / 2);

    useFrame(ref, () => {
        if (reduced) return;
        const box = ref.current!.getBoundingClientRect();
        const p = clamp((window.innerHeight * 0.86 - box.top) / (window.innerHeight * 0.72 + box.height * 0.4));
        [...ref.current!.children].forEach((tape, i) => {
            const run = tape.firstElementChild as HTMLElement;
            const travel = run.scrollWidth - tape.clientWidth;
            run.style.transform = `translate3d(${(-travel * (i ? 1 - p : p)).toFixed(1)}px, 0, 0)`;
        });
    });

    return (
        <div ref={ref} className="tapes" aria-hidden="true">
            {[courses.slice(0, half), courses.slice(half)].map((group, i) => (
                <div key={i} className="tapes__tape">
                    <p>
                        {group.map((c) => (
                            <span key={c.name + c.inst}>
                                {c.name}
                                <small>{c.inst}</small>
                            </span>
                        ))}
                    </p>
                </div>
            ))}
        </div>
    );
};
