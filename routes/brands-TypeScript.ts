import { Router } from 'express';

import controller from '../controllers/brands.js';
import upload from '../middlewares/upload-TypeScript.ts';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/brands.schema.js';

const router = Router();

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
    upload.single('logo'),
    controller.create,
);

router.put(
    '/update/:id',
    validation(schema.update, 'body'),
    upload.single('logo'),
    controller.update,
);

router.delete(
    '/delete/:id',
    validation(schema.delete, 'params'),
    controller.delete,
);

export default router;