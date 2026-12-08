import {Router} from 'express';

import controller from '../controllers/comparison.js';
import validation from '../middlewares/validation.js';
import schema from '../middlewares/schemas/comparison.schema.js';

const router = new Router();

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

router.get('/compare', (req, res) => {
    res.render('comparison');
});

router.delete(
  '/',
  controller.deleteAll,
);

export default router;