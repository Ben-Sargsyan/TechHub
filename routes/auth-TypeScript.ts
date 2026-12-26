import {
    Router,
    type Response,
    type Request,
} from 'express';

import oauth2Client from '../config/google.js';

import controller from '../controllers/users.js';

const router = Router();

router.get('/google', (_req: Request, res: Response) => {

    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    if (!redirectUri) {
        throw new Error('GOOGLE_REDIRECT_URI is not defined');
    }

    const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'openid',
            'email',
            'profile',
        ],
        redirect_uri: redirectUri,
    });

    res.redirect(url);
});

router.get(
    '/google/callback',
    controller.googleCallback,
);


export default router;

