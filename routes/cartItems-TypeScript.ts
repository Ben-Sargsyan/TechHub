import { Router } from 'express';

import controller from '../controllers/cartItems.js';

const router = Router();

router.post(
    '/',
    controller.create,
);

router.get(
    '/',
    controller.getAll,
);

router.get(
    '/check/:productId',
    controller.check,
);

router.delete(
    '/:productId',
    controller.delete,
);

router.post(
    '/plus-minus',
    controller.countPlusAndMinus,
);

router.delete(
    '/',
    controller.allItemsDelete,
);

export default router;