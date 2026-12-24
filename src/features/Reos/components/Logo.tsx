import React from 'react';

/** La marca de REOS, a una tinta como sale en un ticket. */
export const Logo: React.FC = () => (
    <svg className="ticket__logo" viewBox="0 0 438 438" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="42">
            <path d="M219 414.5A196 196 0 1 1 379.6 330.4C358.4 360.7 325 378 285 375C238 372 208 329 199 207" />
            <path d="M118 161C165 121 210 105 252 105C294 105 318 133 318 169C318 220 273 245 215 253" />
        </g>
        <path fill="currentColor" d="M180 207h41l-78 138-36-22z" />
    </svg>
);
