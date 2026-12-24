import React from 'react';

/** Gemini contesta en Markdown: acá alcanza con negritas, viñetas y renglones. */
export const Answer: React.FC<{ text: string }> = ({ text }) => (
    <>
        {text
            .split('\n')
            .filter((line) => line.trim())
            .map((line, i) => {
                const bullet = /^\s*[*-]\s+/.test(line);
                const parts = line.replace(/^\s*(?:[*-]|#+)\s+/, '').split(/\*\*(.+?)\*\*/);
                return (
                    <p key={i} className={bullet ? 'is-bullet' : undefined}>
                        {parts.map((part, k) => (k % 2 ? <strong key={k}>{part}</strong> : part))}
                    </p>
                );
            })}
    </>
);
