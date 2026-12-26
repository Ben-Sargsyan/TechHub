import 'dotenv/config';

import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import setupChatSocket from './sockets/chat.socket-TypeScript.ts';
import express from 'express';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import path from 'path';

import redis, { redisClient } from './services/cacheServices-TypeScript.ts';
import {
    createApiLimiter,
    createAuthLimiter
} from './middlewares/rateLimit-TypeScript.ts';

import { setAuthLimiter } from './routes/users.js';

import './migrate-TypeScript.ts';
import './models/index-TypeScript.ts';

import errorHandler from './middlewares/errorHandler-TypeScript.ts';
import sessionMiddleware from './config/session-TypeScript.ts';
import routes from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const server = createServer(app);

const io = new Server(server);

const { PORT, COOKIE_SECRET } = process.env;

if (!PORT) {
    throw new Error('PORT is not defined in environment variables.');
}

if (!COOKIE_SECRET) {
    throw new Error('COOKIE_SECRET is not defined in environment variables.');
}

app.set('views', path.resolve('views'));
app.set('view engine', 'ejs');

app.use(morgan('dev'));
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

    console.log(
        'Socket user:',
        sessionUser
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

async function startServer(): Promise<void> {
    try {
        await redis.connectRedis();

        if (!redisClient.isReady) {
            throw new Error('Redis is not available. Server cannot start.');
        }

        const apiLimiter = createApiLimiter();
        const authLimiter = createAuthLimiter();

        setAuthLimiter(authLimiter);

        app.use(apiLimiter);

        app.get('/socket-test', (_req, res) => {
            res.render('socket-test');
        });

        app.use(routes);

        app.use(errorHandler.notFound);
        app.use(errorHandler.errors);

        server.listen(PORT, () => {
            console.log('Server started on port', PORT);
        });

    } catch (error: unknown) {
        if (error instanceof Error) {
            console.error('Server startup failed:', error.message);
        } else {
            console.error('Server startup failed:', error);
        }

        process.exit(1);
    }
}

startServer();
