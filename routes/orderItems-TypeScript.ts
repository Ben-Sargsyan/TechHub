import { Router } from 'express';

import controller from '../controllers/orderItems.js';

const router = Router();

router.post(
    '/',
    controller.createOrderItem,
);

router.post(
    '/orderId',
    controller.getAllOrderItem,
);

export default router;