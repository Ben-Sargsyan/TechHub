import { Server, Socket } from 'socket.io';

import ChatConversations from '../models/ChatConversations-TypeScript.ts';
import ChatMessages from '../models/ChatMessages-TypeScript.ts';
import Notifications from '../models/Notifications-TypeScript.ts';
import Users from '../models/Users-TypeScript.ts';

type UserRole = 'admin' | 'user';

type SessionUser = {
    id: number | string;
    role: UserRole;
};

type ChatSession = {
    user?: SessionUser;
};

type ChatSocketData = {
    conversationId?: number;
};

type ChatOpenPayload = {
    conversationId?: number | string;
};

type ChatSendPayload = {
    message?: unknown;
    conversationId?: number | string;
};

type ChatServer = Server<
    Record<string, (...args: any[]) => void>,
    Record<string, (...args: any[]) => void>,
    Record<string, (...args: any[]) => void>,
    ChatSocketData
>;

type ChatSocket = Socket<
    Record<string, (...args: any[]) => void>,
    Record<string, (...args: any[]) => void>,
    Record<string, (...args: any[]) => void>,
    ChatSocketData
> & {
    request: Socket['request'] & {
        session?: ChatSession;
    };
};

export default function setupChatSocket(io: ChatServer): void {
    io.on('connection', async (socket) => {
        const chatSocket = socket as ChatSocket;

        const sessionUser = chatSocket.request.session?.user;

        if (!sessionUser?.id) {
            socket.emit('chat:error', {
                message: 'You must log in to use the chat.',
            });

            socket.disconnect(true);
            return;
        }

        const userId = Number(sessionUser.id);
        const role = sessionUser.role;

        if (
            !Number.isSafeInteger(userId) ||
            userId <= 0 ||
            (role !== 'admin' && role !== 'user')
        ) {
            socket.disconnect(true);
            return;
        }

        console.log('Chat socket connected:', {
            socketId: socket.id,
            userId,
            role,
        });

        if (role === 'admin') {
            socket.join('chat:admins');
        }

        if (role === 'user') {
            try {
                let conversation = await ChatConversations.findOne({
                    where: { userId },
                    order: [['id', 'ASC']],
                });

                if (!conversation) {
                    try {
                        conversation = await ChatConversations.create({
                            userId,
                            status: 'open',
                        });
                    } catch (error: unknown) {
                        const errorName = error instanceof Error
                            ? error.name
                            : '';

                        if (
                            errorName === 'SequelizeUniqueConstraintError' ||
                            errorName === 'SequelizeDatabaseError'
                        ) {
                            conversation = await ChatConversations.findOne({
                                where: { userId },
                                order: [['id', 'ASC']],
                            });

                            if (!conversation) {
                                throw error;
                            }
                        } else {
                            throw error;
                        }
                    }
                }

                if (!conversation) {
                    throw new Error(
                        'Conversation not found or created.'
                    );
                }

                chatSocket.data.conversationId = conversation.id;

                socket.join(`chat:conversation:${conversation.id}`);
                socket.join(`chat:user:${userId}`);

                const messages = await ChatMessages.findAll({
                    where: {
                        conversationId: conversation.id,
                    },
                    order: [['createdAt', 'ASC']],
                    limit: 100,
                });

                socket.emit('chat:ready', {
                    conversationId: conversation.id,
                    messages,
                });
            } catch (error: unknown) {
                console.error('Chat initialization error:', error);

                socket.emit('chat:error', {
                    message: 'Unable to open the chat. Please try again later.',
                });
            }
        }

        socket.on(
            'chat:open',
            async (payload: ChatOpenPayload = {}) => {
                if (role !== 'admin') {
                    socket.emit('chat:error', {
                        message: 'Insufficient permissions for this action.',
                    });

                    return;
                }

                const conversationId = Number(payload.conversationId);

                if (
                    !Number.isSafeInteger(conversationId) ||
                    conversationId <= 0
                ) {
                    socket.emit('chat:error', {
                        message: 'Invalid dialogue ID.',
                    });

                    return;
                }

                try {
                    const conversation = await ChatConversations.findByPk(
                        conversationId
                    );

                    if (!conversation) {
                        socket.emit('chat:error', {
                            message: 'Dialogue not found.',
                        });

                        return;
                    }

                    const conversationUser = await Users.findByPk(
                        conversation.userId
                    );

                    if (
                        !conversationUser ||
                        conversationUser.role !== 'user'
                    ) {
                        socket.emit('chat:error', {
                            message: 'You can only open conversations with users.',
                        });

                        return;
                    }

                    socket.join(`chat:conversation:${conversation.id}`);

                    const messages = await ChatMessages.findAll({
                        where: {
                            conversationId: conversation.id,
                        },
                        order: [['createdAt', 'ASC']],
                        limit: 100,
                    });

                    socket.emit('chat:history', {
                        conversationId: conversation.id,
                        messages,
                    });
                } catch (error: unknown) {
                    console.error('Loading chat history error:', error);

                    socket.emit('chat:error', {
                        message: 'Failed to load chat history.',
                    });
                }
            }
        );

        socket.on(
            'chat:send',
            async (payload: ChatSendPayload = {}) => {
                const message = typeof payload.message === 'string'
                    ? payload.message.trim()
                    : '';

                if (!message || message.length > 2000) {
                    socket.emit('chat:error', {
                        message: 'The message must contain between 1 and 2000 characters.',
                    });

                    return;
                }

                try {
                    let conversation;

                    if (role === 'user') {
                        if (!chatSocket.data.conversationId) {
                            socket.emit('chat:error', {
                                message: 'Your dialogue is not ready yet. Please try again.',
                            });

                            return;
                        }

                        conversation = await ChatConversations.findOne({
                            where: {
                                id: chatSocket.data.conversationId,
                                userId,
                            },
                        });
                    } else if (role === 'admin') {
                        const conversationId = Number(
                            payload.conversationId
                        );

                        if (
                            !Number.isSafeInteger(conversationId) ||
                            conversationId <= 0
                        ) {
                            socket.emit('chat:error', {
                                message: 'Please specify the appropriate dialogue for the response.',
                            });

                            return;
                        }

                        conversation = await ChatConversations.findByPk(
                            conversationId
                        );
                    }

                    if (!conversation) {
                        socket.emit('chat:error', {
                            message: 'Dialogue not found or access denied.',
                        });

                        return;
                    }

                    if (role === 'admin') {
                        const conversationUser = await Users.findByPk(
                            conversation.userId
                        );

                        if (
                            !conversationUser ||
                            conversationUser.role !== 'user'
                        ) {
                            socket.emit('chat:error', {
                                message: 'You cannot reply to this conversation.',
                            });

                            return;
                        }
                    }

                    if (conversation.status === 'closed') {
                        socket.emit('chat:error', {
                            message: 'This dialogue is closed.',
                        });

                        return;
                    }

                    const savedMessage = await ChatMessages.create({
                        conversationId: conversation.id,
                        senderId: userId,
                        senderRole: role,
                        message,
                        isRead: false,
                    });

                    await conversation.update({
                        lastMessageAt: savedMessage.createdAt,
                    });

                    const messageData = savedMessage.toJSON();

                    io.to(`chat:conversation:${conversation.id}`).emit(
                        'chat:new-message',
                        messageData
                    );

                    if (role === 'user') {
                        const admin = await Users.findOne({
                            where: {
                                role: 'admin',
                            },
                        });

                        if (admin) {
                            const notification = await Notifications.create({
                                recipientId: admin.id,
                                recipientRole: 'admin',
                                conversationId: conversation.id,
                                messageId: messageData.id,
                                type: 'chat-message',
                                title: 'New message',
                                message: message.slice(0, 255),
                                isRead: false,
                            });

                            io.to('chat:admins').emit(
                                'chat:admin-notification',
                                {
                                    id: notification.id,
                                    recipientId: admin.id,
                                    conversationId: conversation.id,
                                    messageId: messageData.id,
                                    title: notification.title,
                                    message: notification.message,
                                    isRead: notification.isRead,
                                    createdAt: notification.createdAt,
                                }
                            );
                        }
                    }

                    if (role === 'admin') {
                        try {
                            const notification = await Notifications.create({
                                recipientId: conversation.userId,
                                recipientRole: 'user',
                                conversationId: conversation.id,
                                messageId: messageData.id,
                                type: 'chat-message',
                                title: 'New reply from support',
                                message: message.slice(0, 255),
                                isRead: false,
                            });

                            io.to(`chat:user:${conversation.userId}`).emit(
                                'chat:user-notification',
                                {
                                    id: notification.id,
                                    recipientId: conversation.userId,
                                    conversationId: conversation.id,
                                    messageId: messageData.id,
                                    title: notification.title,
                                    message: notification.message,
                                    isRead: false,
                                    createdAt: notification.createdAt,
                                }
                            );

                            console.log(
                                `Real-time notification sent to user ${conversation.userId}`
                            );
                        } catch (error: unknown) {
                            console.error('User notification error:', error);
                        }
                    }
                } catch (error: unknown) {
                    console.error('Sending chat message error:', error);

                    socket.emit('chat:error', {
                        message: 'Failed to send message.',
                    });
                }
            }
        );

        socket.on('disconnect', () => {
            console.log('Chat socket disconnected:', socket.id);
        });
    });
}
