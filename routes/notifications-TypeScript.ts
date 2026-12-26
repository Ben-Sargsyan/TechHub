import { Router } from 'express';

import controller from '../controllers/notifications.js';

const router = Router();

router.get(
    '/admin',
    controller.getAdminNotifications,
);

router.delete(
    '/admin/:id',
    controller.deleteAdminNotifications,
);

router.delete(
    '/admin',
    controller.deleteAllAdminNotifications,
);

router.get(
    '/user',
    controller.getUserNotifications,
);

router.delete(
    '/user/:id',
    controller.deleteUserNotifications,
);

router.patch(
    '/user/read/:conversationId',
    controller.markNoticifationsReadUser,
);

router.patch(
    '/admin/read/:conversationId',
    controller.markNotificationReadAdmin,
);

router.delete(
    '/unread',
    controller.deleteReadNotifications,
);

export default router;