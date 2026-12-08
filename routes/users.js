import {Router} from 'express';

import controller from '../controllers/users.js';
import validation from '../middlewares/validation.js';
import schema from '../middlewares/schemas/users.schemas.js';
import upload from '../middlewares/upload.js';
import isAdmin from '../middlewares/isAdmin.js';

const router = new Router();

router.get(
    '/',
    controller.getAll,
);

router.delete(
  '/delete',
  controller.delete,
);

router.post(
  '/banned',
  controller.userBanned,
);

router.get(
    '/byId/:id',
    controller.getById,
);

router.post(
    '/update',
    controller.userDataUpdate,
);

router.get('/profile', (req, res) => {
    res.render('profile');
});

router.patch(
    '/profile/phone',
    controller.profilePhone,
);

router.post(
    '/register',
    validation(schema.register, 'body'),
    controller.register,
);

router.post(
    '/login',
    validation(schema.login, 'body'),
    controller.login,
);

router.post(
    '/activate',
    validation(schema.activate, 'body'),
    controller.activate,
);

router.post(
    '/logout',
    controller.logout,
);

router.get(
    '/api/profile',
    controller.profile,
);

router.post(
    '/avatar',
    upload.single('avatar'),
    controller.uploadAvatar,
);

router.post(
    '/resend-code',
    controller.resendCode,
);

router.post(
    '/sendCode',
    controller.sendResetCodeForPassword,
);

router.post(
    '/resetActivate',
    controller.resetCodeCheck,
);

router.post(
    '/resendResetCode',
    controller.resendResetCode,
);

router.post(
    '/newPassword',
    controller.newPassword,
);

router.get('/forgot-password', (req, res) => {
    res.render('forgot-password');
});

router.get('/register', (req, res) => {
    res.render('register');
});

router.get('/admin', isAdmin, (req, res) => {
    res.render('adminDashboard');
});

router.get('/login', (req, res) => {
    res.render('login');
});

router.get('/activate', (req, res) => {
    const email = req.session.verifyEmail;

    res.render('activateEmail', {
        email,
    });
});

router.get('/reset-password', (req, res) => {
    const email = req.session.resetEmail;

    res.render('resetCode', {
        email,
    });
});

router.get('/new-password', (req, res) => {
    res.render('new-password');
});

export default router;