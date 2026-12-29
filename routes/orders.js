import {Router} from 'express';

import controller from '../controllers/orders.js';

const router = new Router();


router.get('/:userId', (req, res) => {
    res.render('orders');
});

router.post(
    '/:orderId/pay',
    controller.createPayment,
);

router.get('/:orderId/verify-payment', controller.verifyPayment);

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