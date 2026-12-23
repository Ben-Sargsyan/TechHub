export type recipientRole = 'user' | 'admin';

export type notificationType = 'chat-message';

export type Notifications = {
    id: number;
    recipientId: number;
    recipientRole: recipientRole;
    conversationId: number;
    messageId: number;
    type: notificationType;
    title: string;
    message: string;
    isRead: boolean;
}