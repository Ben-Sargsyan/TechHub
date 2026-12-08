import {Router} from 'express';

import controller from '../controllers/productImages.js';
import upload from '../middlewares/upload.js';

const router = new Router();

router.post(
  '/',
    upload.array('images', 10),
    controller.create,
);

router.get(
  '/:id',
    controller.getAllImages,
);

router.put(
  '/:id',
  upload.single('image'),
  controller.update,
);

router.delete(
  '/:id',
  controller.delete,
);

export default router;