import {Router} from 'express';

import controller from '../controllers/carts.js';

const router = new Router();

router.post(
  '/',
  controller.create,
);

router.get(
  '/',
  controller.getById,
);

router.get('/carts/:id', (req, res) => {
    res.render('carts');
});

router.get('/checkout', (req, res) => {
    const userId = req.session.user.id;

    res.render('checkout', {
        userId
    });
});

export default router;