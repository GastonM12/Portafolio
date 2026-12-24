import { useSyncExternalStore } from 'react';

export const useMedia = (query: string) =>
    useSyncExternalStore(
        (notify) => {
            const mq = window.matchMedia(query);
            mq.addEventListener('change', notify);
            return () => mq.removeEventListener('change', notify);
        },
        () => window.matchMedia(query).matches,
    );
