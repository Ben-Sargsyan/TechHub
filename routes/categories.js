import {Router} from 'express';

import controller from '../controllers/categories.js';
import upload from '../middlewares/upload.js';
import validation from '../middlewares/validation.js';
import schema from '../middlewares/schemas/categories.schema.js';

const router = new Router();

router.get('/list', (req, res) => {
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