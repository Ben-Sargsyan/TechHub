import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/favorites.js';
import validation from '../middlewares/validation-TypeScript.ts';
import schema from '../middlewares/schemas/favorites.schema.js';

const router = Router();

router.post(
    '/create',
    validation(schema.create, 'body'),
    controller.createFavorite,
);

router.delete(
    '/delete',
    validation(schema.delete, 'body'),
    controller.deleteFavorite,
);

router.delete(
    '/delete-all',
    controller.deleteAll,
);

router.get(
    '/',
    controller.getFavorites,
);

router.get('/list', (_req: Request, res: Response) => {
    res.render('favorites');
});

export default router;