import ChatConversations from '../models/ChatConversations.js';
import ChatMessages from '../models/ChatMessages.js';
import Notifications from '../models/Notifications.js';
import Users from '../models/Users.js';

export default function setupChatSocket(io) {
    io.on('connection', async (socket) => {
        const sessionUser = socket.request.session?.user;

        if (!sessionUser?.id) {
            socket.emit('chat:error', {
                message: 'You must log in to use the chat.'
            });

            socket.disconnect(true);
            return;
        }

        const userId = Number(sessionUser.id);
        const role = sessionUser.role;

        console.log('Chat socket connected:', {
            socketId: socket.id,
            userId,
            role
        });

        if (role === 'admin') {
            socket.join('chat:admins');
        }

        if (role === 'user') {
            try {
                let conversation = await ChatConversations.findOne({
                    where: { userId },
                    order: [['id', 'ASC']]
                });

                if (!conversation) {
                    try {
                        conversation = await ChatConversations.create({
                            userId,
                            status: 'open'
                        });

                    } catch (error) {
                        if (
                            error.name === 'SequelizeUniqueConstraintError' ||
                            error.name === 'SequelizeDatabaseError'
                        ) {
                            conversation = await ChatConversations.findOne({
                                where: { userId },
                                order: [['id', 'ASC']]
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
                    throw new Error('Conversation not found or created.');
                }

                socket.data.conversationId = conversation.id;

                socket.join(`chat:conversation:${conversation.id}`);

                socket.join(`chat:user:${userId}`);

                const messages = await ChatMessages.findAll({
                    where: {
                        conversationId: conversation.id
                    },
                    order: [['createdAt', 'ASC']],
                    limit: 100
                });

                socket.emit('chat:ready', {
                    conversationId: conversation.id,
                    messages
                });

            } catch (error) {
                console.error('Chat initialization error:', error);

                socket.emit('chat:error', {
                    message: 'Unable to open the chat. Please try again later.'
                });
            }
        }

        socket.on('chat:open', async (payload = {}) => {
            if (role !== 'admin') {
                socket.emit('chat:error', {
                    message: 'Insufficient permissions for this action.'
                });
                return;
            }

            const conversationId = Number(payload.conversationId);

            if (!Number.isSafeInteger(conversationId) || conversationId <= 0) {
                socket.emit('chat:error', {
                    message: 'Invalid dialogue ID.'
                });
                return;
            }

            try {
                const conversation = await ChatConversations.findByPk(
                    conversationId
                );

                if (!conversation) {
                    socket.emit('chat:error', {
                        message: 'Dialogue not found.'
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
                        message: 'You can only open conversations with users.'
                    });
                    return;
                }

                socket.join(`chat:conversation:${conversation.id}`);

                const messages = await ChatMessages.findAll({
                    where: {
                        conversationId: conversation.id
                    },
                    order: [['createdAt', 'ASC']],
                    limit: 100
                });

                socket.emit('chat:history', {
                    conversationId: conversation.id,
                    messages
                });

            } catch (error) {
                console.error('Loading chat history error:', error);

                socket.emit('chat:error', {
                    message: 'Failed to load chat history.'
                });
            }
        });

        socket.on('chat:send', async (payload = {}) => {
            const message = typeof payload.message === 'string'
                ? payload.message.trim()
                : '';

            if (!message || message.length > 2000) {
                socket.emit('chat:error', {
                    message: 'The message must contain between 1 and 2000 characters.'
                });
                return;
            }

            let conversation;

            try {
                if (role === 'user') {

                    if (!socket.data.conversationId) {
                        socket.emit('chat:error', {
                            message: 'Your dialogue is not ready yet. Please try again.'
                        });
                        return;
                    }

                    conversation = await ChatConversations.findOne({
                        where: {
                            id: socket.data.conversationId,
                            userId
                        }
                    });

                }

                else if (role === 'admin') {

                    const conversationId = Number(payload.conversationId);

                    if (
                        !Number.isSafeInteger(conversationId) ||
                        conversationId <= 0
                    ) {
                        socket.emit('chat:error', {
                            message: 'Please specify the appropriate dialogue for the response.'
                        });
                        return;
                    }

                    conversation = await ChatConversations.findByPk(
                        conversationId
                    );

                } else {
                    socket.emit('chat:error', {
                        message: 'Insufficient permissions to send messages.'
                    });
                    return;
                }

                if (!conversation) {
                    socket.emit('chat:error', {
                        message: 'Dialogue not found or access denied.'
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
                            message: 'You cannot reply to this conversation.'
                        });
                        return;
                    }
                }

                if (conversation.status === 'closed') {
                    socket.emit('chat:error', {
                        message: 'This dialogue is closed.'
                    });
                    return;
                }

                const savedMessage = await ChatMessages.create({
                    conversationId: conversation.id,
                    senderId: userId,
                    senderRole: role,
                    message,
                    isRead: false
                });

                await conversation.update({
                    lastMessageAt: savedMessage.createdAt
                });

                const messageData = savedMessage.toJSON();

                io.to(`chat:conversation:${conversation.id}`).emit(
                    'chat:new-message',
                    messageData
                );

                if (role === 'user') {

                    const admin = await Users.findOne({
                        where: {
                            role: 'admin'
                        }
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
                            isRead: false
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
                                createdAt: notification.createdAt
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
                            isRead: false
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
                                createdAt: notification.createdAt
                            }
                        );

                        console.log(
                            `Real-time notification sent to user ${conversation.userId}`
                        );

                    } catch (error) {
                        console.error('User notification error:', error);
                    }
                }

            } catch (error) {
                console.error('Sending chat message error:', error);

                socket.emit('chat:error', {
                    message: 'Failed to send message.'
                });
            }
        });

        socket.on('disconnect', () => {
            console.log('Chat socket disconnected:', socket.id);
        });
    });
}
