export type chatStatus = 'open' | 'closed';

export type ChatConversations = {
    id: number;
    userId: number;
    status: chatStatus;
    lastMessageAt: Date | null;
}