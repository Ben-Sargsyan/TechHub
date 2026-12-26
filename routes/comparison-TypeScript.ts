import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/comparison.js';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/comparison.schema.js';

const router = Router();

router.post(
    '/',
    validation(schema.create, 'body'),
    controller.create,
);

router.get(
    '/',
    controller.getAll,
);

router.delete(
    '/:id',
    validation(schema.delete, 'params'),
    controller.delete,
);

router.get('/compare', (_req: Request, res: Response) => {
    res.render('comparison');
});

router.delete(
    '/',
    controller.deleteAll,
);

export default router;