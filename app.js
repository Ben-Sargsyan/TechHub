import 'dotenv/config';
import morgan from 'morgan';
import paynetWebhook from './controllers/paynet.webhook.js';
import { createServer } from 'http';
import { Server } from 'socket.io';
import setupChatSocket from './sockets/chat.socket.js';
import express from 'express';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import path from 'path';

import redis, { redisClient } from './services/cacheServices.js';
import { createApiLimiter, createAuthLimiter } from './middlewares/rateLimit.js';
import { setAuthLimiter } from './routes/users.js';
import migrate from './migrate.js';

await migrate();


import errorHandler from './middlewares/errorHandler.js';
import sessionMiddleware from './config/session.js';
import routes from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.set('trust proxy', 1);

const server = createServer(app);

const io = new Server(server);

const { PORT, COOKIE_SECRET } = process.env;

app.set('views', path.resolve('views'));
app.set('view engine', 'ejs');

app.use(morgan('dev'));

app.post(
    '/webhooks/paynet',
    express.raw({ type: '*/*' }),
    paynetWebhook
);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(cookieParser(COOKIE_SECRET));
app.use(sessionMiddleware);

app.use(express.static(path.join(__dirname, 'public')));

io.engine.use(sessionMiddleware);

io.on('connection', (socket) => {
    const sessionUser = socket.request.session?.user;

    socket.emit('session:status', {
        authenticated: Boolean(sessionUser),
        user: sessionUser
            ? {
                id: sessionUser.id,
                role: sessionUser.role
            }
            : null
    });

    console.log('Socket connected:', socket.id);

    console.log('Socket user:', sessionUser
        ? {
            id: sessionUser.id,
            role: sessionUser.role
        }
        : 'Not authenticated'
    );

    socket.on('disconnect', () => {
        console.log('Socket disconnected:', socket.id);
    });
});

setupChatSocket(io);

async function startServer() {
    try {
        await redis.connectRedis();

        if (!redisClient.isReady) {
            throw new Error('Redis is not available. Server cannot start.');
        }

        const apiLimiter = createApiLimiter();
        const authLimiter = createAuthLimiter();

        setAuthLimiter(authLimiter);

        app.use(apiLimiter);

        app.get('/socket-test', (req, res) => {
            res.render('socket-test');
        });

        app.use(routes);

        app.use(errorHandler.notFound);
        app.use(errorHandler.errors);

        server.listen(PORT, () => {
            console.log('Server started on port', PORT);
        });

    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
}

startServer();
