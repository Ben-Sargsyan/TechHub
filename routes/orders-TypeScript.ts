import { Router } from 'express';

import controller from '../controllers/orders.js';

const router = Router();

router.get('/:userId', (req, res) => {
    res.render('orders');
});

router.post(
    '/',
    controller.createOrder,
);

router.post(
    '/byUserId',
    controller.getByUserId,
);

router.get(
    '/',
    controller.getAllOrders,
);


export default router;