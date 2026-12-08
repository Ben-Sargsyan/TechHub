import {Router} from 'express';

import controller from '../controllers/productStores.js';
import validation from '../middlewares/validation.js';
import schema from '../middlewares/schemas/productStores.schema.js';


const router = new Router();

router.post(
  '/',
  validation(schema.create, 'body'),
  controller.create,
);

router.get(
  '/:productId',
  controller.get,
);

router.post(
  '/byFilter',
  controller.getByFilter,
);

export default router;