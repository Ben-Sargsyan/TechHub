import {Router} from 'express';
import oauth2Client from '../config/google.js';

import controller from '../controllers/users.js';

const router = new Router();


router.get('/google', (req, res) => {

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',

    scope: [
      'openid',
      'email',
      'profile',
    ],

    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
  });

  res.redirect(url);

});


router.get(
  '/google/callback',
  controller.googleCallback,
);


export default router;