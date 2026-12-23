export type senderRole = 'user' | 'admin';

export type ChatMessages = {
    id: number;
    conversationId: number;
    senderId: number;
    senderRole: senderRole;
    message: string;
    isRead: boolean;
}