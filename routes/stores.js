import {Router} from 'express';

import controller from '../controllers/stores.js';
import upload from '../middlewares/upload.js';
import validation from '../middlewares/validation.js';
import schema from '../middlewares/schemas/stores.schema.js';

const router = new Router();

router.get('/list', (req, res) => {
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