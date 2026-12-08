import {Router} from 'express';

import upload from '../middlewares/upload.js';
import brandController from '../controllers/brands.js';
import validation from '../middlewares/validation.js';
import schema from '../middlewares/schemas/brands.schema.js';

const router = new Router();

router.get(
  '/',
  brandController.getAll,
);

router.get(
 '/:id',
 brandController.getById,
);

router.post(
  '/create',
  validation(schema.create, 'body'),
  upload.single('logo'),
  brandController.create,
);

router.put(
  '/update/:id',
  validation(schema.update, 'body'),
  upload.single('logo'),
  brandController.update,
);

router.delete(
  '/delete/:id',
  validation(schema.delete, 'params'),
  brandController.delete,
);

export default router;