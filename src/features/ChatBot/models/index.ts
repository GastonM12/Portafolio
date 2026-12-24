export interface Message {
    id: string;
    role: 'user' | 'assistant';
    text: string;
    /** La pregunta que no se pudo contestar y su aviso no se mandan como historial. */
    failed?: boolean;
}
