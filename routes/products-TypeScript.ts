import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/products.js';
import upload from '../middlewares/upload-TypeScript.ts';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/products.schema.js';

const router = Router();

router.get(
  '/',
  controller.getAll,
);

router.get(
  '/search',
  controller.searchProducts,
);

router.get('/product/:id', (_req: Request, res: Response) => {
    res.render('product');
});

router.get(
    '/:id',
    controller.getById,
);

router.get(
    '/category/:categoryId',
    controller.getProductsByCategoryId,
);

router.get('/categories/:id', (_req: Request, res: Response) => {
    res.render('products');
});

router.post(
    '/byFilter',
    controller.filterByBrandId,
);

router.post(
    '/create',
    validation(schema.create, 'body'),
    upload.single('image'),
    controller.create,
);


router.post(
    '/name',
    controller.getBrandAndCategoryName,
);

router.put(
    '/update/:id',
    validation(schema.update, 'body'),
    upload.single('image'),
    controller.update,
);

router.delete(
    '/delete/:id',
    validation(schema.delete, 'params'),
    controller.delete,
);

export default router;