import {Router} from 'express';

import controller from '../controllers/adminChat.js';
import requireAuth from '../middlewares/requireAdmin.js';

const router = new Router();

router.get('/page', requireAuth, (req, res) => {
    res.render('admin-chat');
});

router.get(
    '/',
    requireAuth,
    controller.getConversations,
);

router.get(
    '/:id/messages',
    requireAuth,
    controller.getByConversationId,
);

router.get(
  '/id',
  controller.getConversationId,
);

export default router;