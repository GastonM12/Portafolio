import { useState } from 'react';
import { useCopy } from '../../../content/copy';
import { Message } from '../models';
import { generateAIResponse } from '../services/chatService';

let count = 0;
const nextId = () => String(++count);

export const useChatBot = () => {
    const { t } = useCopy();
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const send = async (raw: string) => {
        const text = raw.trim();
        if (!text || isLoading) return;
        const question: Message = { id: nextId(), role: 'user', text };
        const history = messages.filter((msg) => !msg.failed);
        setMessages((list) => [...list, question]);
        setIsLoading(true);
        try {
            const answer = await generateAIResponse(history, text);
            setMessages((list) => [...list, { id: nextId(), role: 'assistant', text: answer }]);
        } catch (error) {
            console.error('Chat:', error);
            setMessages((list) => [
                ...list.map((msg) => (msg === question ? { ...msg, failed: true } : msg)),
                { id: nextId(), role: 'assistant', text: t.chat.error, failed: true },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return { messages, isLoading, send };
};
