import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/adminChat.js';
import requireAdmin from "../middlewares/requireAdmin-TypeScript.ts";
import requireAuth from "../middlewares/requireAdmin.js";

const router = Router();

router.get('/page', requireAdmin, (_req: Request, res: Response) => {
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