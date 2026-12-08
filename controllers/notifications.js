import HttpErrors from 'http-errors';
import Notifications from '../models/Notifications.js';

export default {
    async getAdminNotifications(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'admin') {
                throw new HttpErrors(403, {
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const adminId = req.session.user.id;

            const notifications = await Notifications.findAll({
                where: {
                    recipientId: adminId,
                    recipientRole: 'admin',
                },
                order: [['createdAt', 'DESC']],
                limit: 50,
            });

            const unreadCount = await Notifications.count({
                where: {
                    recipientId: adminId,
                    recipientRole: 'admin',
                    isRead: false,
                }
            });

            res.status(200).json({
                notifications,
                unreadCount,
            });
        } catch (e) {
            next(e);
        }
    },

    async deleteAdminNotifications(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'admin') {
                throw new HttpErrors(403, {
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const adminId = req.session.user.id;
            const {id} = req.params;

            const deletedCount = await Notifications.destroy({
                where: {
                    id,
                    recipientId: adminId,
                    recipientRole: 'admin',
                },
            });

            if (!deletedCount) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Notifications not found',
                    },
                });
            }

            res.status(200).json({
                message: 'Notification deleted successfully',
            });
        } catch (e) {
            next(e);
        }
    },

    async deleteAllAdminNotifications(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'admin') {
                throw new HttpErrors(403, {
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const adminId = req.session.user.id;

            const deletedCount = await Notifications.destroy({
                where: {
                    recipientId: adminId,
                    recipientRole: 'admin',
                },
            });

            res.status(200).json({
                message: 'All Notifications deleted',
                deletedCount,
            });
        } catch (e) {
            next(e);
        }
    },

    async getUserNotifications(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'user') {
                throw new HttpErrors({
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const userId = req.session.user.id;

            const notifications = await Notifications.findAll({
                where: {
                    recipientId: userId,
                    recipientRole: 'user',
                },
                order: [['createdAt', 'DESC']],
                limit: 50,
            });

            const unreadCount = await Notifications.count({
                where: {
                    recipientId: userId,
                    recipientRole: 'user',
                    isRead: false,
                },
            });

            res.status(200).json({
                notifications,
                unreadCount,
            });
        } catch (e) {
            next(e);
        }
    },

    async deleteUserNotifications(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'user') {
                throw new HttpErrors(403, {
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const userId = req.session.user.id;
            const {id} = req.params;

            const notifications = await Notifications.findOne({
                where: {
                    id,
                    recipientId: userId,
                    recipientRole: 'user',
                },
            });

            if (!notifications) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Notifications not found',
                    },
                });
            }

            await notifications.destroy();

            const unreadCount = await Notifications.count({
                where: {
                    recipientId: userId,
                    recipientRole: 'user',
                    isRead: false,
                },
            });

            res.status(200).json({
                message: 'Notification deleted successfully.',
                id: notifications.id,
                unreadCount,
            });
        } catch (e) {
            next(e);
        }
    },

    async markNoticifationsReadUser(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'user') {
                throw new HttpErrors(403, {
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const userId = req.session.user.id;
            const conversationId = req.params.conversationId;

            await Notifications.update(
                {isRead: true},
                {
                    where: {
                        recipientId: userId,
                        recipientRole: 'user',
                        conversationId,
                        isRead: false,
                    }
                }
            );

            const unreadCount = await Notifications.count({
                where: {
                    recipientId: userId,
                    recipientRole: 'user',
                    isRead: false,
                },
            });

            res.status(200).json({
                message: 'Notification marked as read',
                unreadCount,
            });
        } catch (e) {
            next(e);
        }
    },

    async markNotificationReadAdmin(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'admin') {
                throw new HttpErrors(403, {
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const adminId = req.session.user.id;
            const conversationId = req.params.conversationId;

            await Notifications.update(
                {isRead: true},
                {
                    where: {
                        recipientId: adminId,
                        recipientRole: 'admin',
                        conversationId,
                        isRead: false,
                    },
                },
            );

            const unreadCount = await Notifications.count({
                where: {
                    recipientId: adminId,
                    recipientRole: 'admin',
                    isRead: false,
                },
            });

            res.status(200).json({
                message: 'Notification marked as read',
                unreadCount,
            });
        } catch(e) {
            next(e);
        }
    },

    async deleteReadNotifications(req, res, next) {
        try {
            if (!req.session?.user || req.session.user.role !== 'user') {
                throw new HttpErrors(403, {
                    errors: {
                        message: 'Access denied',
                    },
                });
            }

            const userId = req.session.user.id;

            const notifications = await Notifications.destroy({
                where: {
                    recipientId: userId,
                    recipientRole: 'user',
                    isRead: true,
                },
            });

            if (!notifications) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Notifications not found',
                    },
                });
            }

            res.status(200).json({
                message: 'Notification deleted successfully.',
            });
        } catch (e) {
            next(e);
        }
    }
}