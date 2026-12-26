import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/categories.js';
import upload from '../middlewares/upload-TypeScript.ts';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/categories.schema.js';

const router = Router();

router.get('/list', (_req: Request, res: Response) => {
    res.render('categories');
});

router.get(
    '/',
    controller.getAll,
);

router.get(
    '/:id',
    controller.getById,
);

router.post(
    '/create',
    validation(schema.create, 'body'),
    upload.single('icon'),
    controller.create,
);

router.put(
    '/update/:id',
    validation(schema.update, 'body'),
    upload.single('icon'),
    controller.update,
);

router.delete(
    '/delete/:id',
    validation(schema.delete, 'params'),
    controller.delete,
);

export default router;