import {Router} from 'express';

import authRouter from './auth.js';
import usersRouter from './users.js';
import categoriesRouter from './categories.js';
import storesRouter from './stores.js';
import brandsRouter from './brands.js';
import productsRouter from './products.js';
import favoritesRouter from './favorites.js';
import productImagesRouter from './productImages.js';
import specificationsRouter from './specifications.js';
import productStoresRouter from './productStores.js';
import cartsRouter from './carts.js';
import cartItemsRouter from './cartItems.js';
import comparisonRouter from './comparison.js';
import paymentMethodsRouter from './paymentMethods.js';
import ordersRouter from './orders.js';
import orderItemsRouter from './orderItems.js';
import adminChatRouter from './adminChat.js';
import notificationsRouter from './notifications.js';

const router = new Router();

router.get('/', (req, res) => {
  res.render('home', {
    user: req.session.user,
  });
});

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/categories', categoriesRouter);
router.use('/stores', storesRouter);
router.use('/brands', brandsRouter);
router.use('/products', productsRouter);
router.use('/favorites', favoritesRouter);
router.use('/product-images', productImagesRouter);
router.use('/specifications', specificationsRouter);
router.use('/product-stores', productStoresRouter);
router.use('/carts', cartsRouter);
router.use('/cartItems', cartItemsRouter);
router.use('/comparison', comparisonRouter);
router.use('/payment-methods', paymentMethodsRouter);
router.use('/orders', ordersRouter);
router.use('/order-items', orderItemsRouter);
router.use('/conversations', adminChatRouter);
router.use('/notifications', notificationsRouter);

export default router;