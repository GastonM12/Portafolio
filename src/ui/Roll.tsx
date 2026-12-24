import React from 'react';

/** Texto que rueda y deja ver una copia al pasar el mouse por el enlace que lo contiene. */
export const Roll: React.FC<{ children: string }> = ({ children }) => (
    <span className="roll">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
    </span>
);
