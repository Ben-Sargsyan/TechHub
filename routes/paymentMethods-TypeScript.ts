import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/paymentMethods.js';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/paymentMethods.schema.js';

const router = Router();

router.post(
    '/',
    validation(schema.create, 'body'),
    controller.createPaymentMethod,
);

router.get(
    '/',
    controller.getAll,
);

router.delete(
    '/:id',
    validation(schema.delete, 'params'),
    controller.deletePaymentMethod,
);

router.get(
    '/find',
    controller.find,
);

router.get('/add', (_req: Request, res: Response)=> {
    res.render('payment');
});

router.post(
    '/paid',
    controller.paidData,
);

export default router;