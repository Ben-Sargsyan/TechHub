import {
    Router,
    type Request,
    type Response,
    type NextFunction,
    type RequestHandler
} from 'express';

import controller from '../controllers/users.js';
import validation from '../middlewares/validation.js';
import schema from '../middlewares/schemas/users.schemas.js';
import upload from '../middlewares/upload.js';
import isAdmin from '../middlewares/isAdmin.js';

const router = Router();

let authLimiter: RequestHandler | null = null;

export function setAuthLimiter(limiter: RequestHandler): void {
    authLimiter = limiter;
}

const applyAuthLimiter: RequestHandler = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    if (!authLimiter) {
        next(new Error('Auth limiter has not been initialized.'));
        return;
    }

    authLimiter(req, res, next);
};

router.get(
    '/',
    controller.getAll
);

router.delete(
    '/delete',
    controller.delete
);

router.post(
    '/banned',
    controller.userBanned
);

router.get(
    '/byId/:id',
    controller.getById
);

router.post(
    '/update',
    controller.userDataUpdate
);

router.get('/profile', (_req: Request, res: Response) => {
    res.render('profile');
});

router.patch(
    '/profile/phone',
    controller.profilePhone
);

router.post(
    '/register',
    applyAuthLimiter,
    validation(schema.register, 'body'),
    controller.register
);

router.post(
    '/login',
    applyAuthLimiter,
    validation(schema.login, 'body'),
    controller.login
);

router.post(
    '/activate',
    applyAuthLimiter,
    validation(schema.activate, 'body'),
    controller.activate
);

router.post(
    '/logout',
    controller.logout
);

router.get(
    '/api/profile',
    controller.profile
);

router.post(
    '/avatar',
    upload.single('avatar'),
    controller.uploadAvatar
);

router.post(
    '/resend-code',
    applyAuthLimiter,
    controller.resendCode
);

router.post(
    '/sendCode',
    applyAuthLimiter,
    controller.sendResetCodeForPassword
);

router.post(
    '/resetActivate',
    applyAuthLimiter,
    controller.resetCodeCheck
);

router.post(
    '/resendResetCode',
    applyAuthLimiter,
    controller.resendResetCode
);

router.post(
    '/newPassword',
    controller.newPassword
);

router.get('/forgot-password', (_req: Request, res: Response) => {
    res.render('forgot-password');
});

router.get('/register', (_req: Request, res: Response) => {
    res.render('register');
});

router.get('/admin', isAdmin, (_req: Request, res: Response) => {
    res.render('adminDashboard');
});

router.get('/login', (_req: Request, res: Response) => {
    res.render('login');
});

router.get('/activate', (req: Request, res: Response) => {
    const email = req.session.verifyEmail;

    res.render('activateEmail', {
        email
    });
});

router.get('/reset-password', (req: Request, res: Response) => {
    const email = req.session.resetEmail;

    res.render('resetCode', {
        email
    });
});

router.get('/new-password', (_req: Request, res: Response) => {
    res.render('new-password');
});

export default router;
