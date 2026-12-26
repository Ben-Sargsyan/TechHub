import {
    Router,
} from 'express';

import controller from '../controllers/specifications.js';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/specifications.schema.js';

const router = Router();

router.post(
  '/',
  validation(schema.create, 'body'),
  controller.create,
);

router.get(
    '/:id',
    controller.getSpecifications,
);

router.post(
    '/byFilter',
    controller.getStorage,
);

router.post(
    '/ramFilter',
    controller.getRam,
);

export default router;