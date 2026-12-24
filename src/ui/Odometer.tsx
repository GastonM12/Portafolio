import React, { useRef } from 'react';
import { useInView } from '../lib/frame';

const DIGITS = '0123456789';

/** Un número que rueda hasta su valor, como el cuentakilómetros de un camión. */
export const Odometer: React.FC<{ value: string }> = ({ value }) => {
    const ref = useRef<HTMLSpanElement>(null);
    // Arranca apenas asoma: parado en cero sería un dato falso.
    const seen = useInView(ref, '0px 0px -2% 0px');
    return (
        <span ref={ref} className="odometer">
            <span className="sr-only">{value}</span>
            <span aria-hidden="true" className="odometer__row">
                {[...value].map((c, i) =>
                    DIGITS.includes(c) ? (
                        <span key={i} className="odometer__window">
                            {c}
                            <span
                                className="odometer__reel"
                                style={{
                                    transform: `translateY(${seen ? -(10 + Number(c)) * 5 : 0}%)`,
                                    transitionDelay: `${i * 70}ms`,
                                }}
                            >
                                {[...DIGITS, ...DIGITS].map((d, k) => (
                                    <span key={k}>{d}</span>
                                ))}
                            </span>
                        </span>
                    ) : (
                        <span key={i}>{c}</span>
                    ),
                )}
            </span>
        </span>
    );
};
