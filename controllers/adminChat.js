import HttpErrors from 'http-errors';
import Users from '../models/Users.js';
import ChatConversations from "../models/ChatConversations.js";
import ChatMessages from "../models/ChatMessages.js";

export default {
    async getConversations(req, res, next) {
        try {
            const conversations = await ChatConversations.findAll({
                include: [
                    {
                        model: Users,
                        as: 'user',
                        attributes: ['id', 'name', 'email', 'avatar']
                    }
                ],
                order: [['lastMessageAt', 'DESC']]
            });

            res.status(200).json({ conversations });

        } catch (e) {
            next(e);
        }
    },

    async getByConversationId(req, res, next) {
        try {
            const conversationId = Number(req.params.id);

            if (
                !Number.isSafeInteger(conversationId) ||
                conversationId <= 0
            ) {
                return res.status(400).json({
                    message: 'Invalid dialogue ID'
                });
            }

            const conversation = await ChatConversations.findByPk(conversationId);

            if (!conversation) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Dialogue not found',
                    },
                });
            }

            const messages = await ChatMessages.findAll({
                where: {
                    conversationId,
                },
                order: [['createdAt', 'DESC']],
            });

            return res.status(200).json({
                conversation,
                messages,
            });
        } catch (e) {
            next(e);
        }
    },

    async getConversationId(req, res, next) {
        try {
            const userId = req.session?.user.id;

            const user = await Users.findByPk(userId);

            if (!user) {
                throw new HttpErrors(401, {
                    errors: {
                        message: 'User not authorized',
                    },
                });
            }

            const conversation = await ChatConversations.findOne({
                where: {
                    userId: userId,
                },
            });

            if (!conversation) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Conversation not found',
                    },
                });
            }

            res.status(200).json({
                conversationId: conversation.id,
            });
        } catch (e) {
            next(e);
        }
    }
}

