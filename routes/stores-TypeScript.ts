import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/stores.js';
import upload from '../middlewares/upload-TypeScript.ts';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/stores.schema.js';

const router = Router();

router.get('/list', (_req: Request, res: Response) => {
    res.render('stores');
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
  upload.single('logo'),
  validation(schema.create, 'body'),
    controller.create,
);

router.put(
  '/update/:id',
  upload.single('logo'),
  validation(schema.update, 'body'),
  controller.update,
);

router.delete(
  '/delete/:id',
  validation(schema.delete, 'params'),
  controller.delete,
);

export default router;
