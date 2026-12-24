import React, { useRef } from 'react';
import { clamp, reduced, scroll, useFrame, useInView } from '../lib/frame';
import { useFit } from './useFit';

interface Props {
    children: string;
    as?: 'h2' | 'h3' | 'p';
    /** Cuerpo buscado según el ancho de la hoja. El ancho de letra se ajusta solo. */
    size: (width: number) => number;
    max?: number;
    className?: string;
    /** Repite el texto para llenar la línea cuando es muy corto. */
    echo?: number;
    /** Registro corrido: imprime debajo una segunda tinta que se desfasa con el scroll. */
    plate?: boolean;
}

/** Una línea que llena la hoja. Entra con la letra angosta y se abre hasta su ancho. */
export const FitText: React.FC<Props> = ({ children, as: Tag = 'p', size, max, className = '', plate, echo = 0 }) => {
    const ref = useRef<HTMLHeadingElement>(null);
    const seen = useInView(ref, '0px 0px -8% 0px');
    useFit(ref, Array(echo + 1).fill(children).join(' '), { size, max });
    useFrame(ref, (time) => {
        if (!plate || reduced) return;
        const v = clamp(scroll.v / 40, -1, 1);
        ref.current!.style.setProperty('--reg-x', `${(0.022 + Math.sin(time / 1400) * 0.006 + v * 0.05).toFixed(4)}em`);
        ref.current!.style.setProperty('--reg-y', `${(0.026 + v * 0.13).toFixed(4)}em`);
    });
    return (
        <Tag
            ref={ref}
            className={`fit ${plate ? 'fit--plate' : ''} ${seen ? 'is-in' : ''} ${className}`}
            data-text={plate ? children : undefined}
        >
            {children}
            {Array.from({ length: echo }, (_, i) => (
                <span key={i} className="fit__echo" aria-hidden="true">
                    {' '}
                    {children}
                </span>
            ))}
        </Tag>
    );
};
