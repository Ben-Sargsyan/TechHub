import {
    Router,
    type Response,
    type Request,
} from 'express';

import controller from '../controllers/carts.js';

const router = Router();

router.post(
    '/',
    controller.create,
);

router.get(
    '/',
    controller.getById,
);

router.get('/carts/:id', (_req: Request, res: Response) => {
    res.render('carts');
});

router.get('/checkout', (req: Request, res: Response) => {
    if (!req.session.user) {
        return res.redirect('/users/login');
    }

    const userId = req.session.user.id;

    res.render('checkout', {
        userId
    });
});

export default router;