import 'dotenv/config';
import morgan from 'morgan';
import {createServer} from 'http';
import { Server } from 'socket.io';
import setupChatSocket from './sockets/chat.socket.js';
import express from 'express';
import cookieParser from 'cookie-parser';
import {fileURLToPath} from 'url';
import path from 'path';
import redis from './services/cacheServices.js';

import './migrate.js';
import './models/index.js';

import errorHandler from './middlewares/errorHandler.js';
import sessionMiddleware from "./config/session.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

import routes from './routes/index.js'

const app = express();

const {PORT, COOKIE_SECRET} = process.env;

app.set('views', path.resolve('views'));
app.set('view engine', 'ejs');

app.use(morgan('dev'));
app.use(express.json());
app.use(sessionMiddleware);
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser(COOKIE_SECRET));

app.use(routes);

app.get('/socket-test', (req, res) => {
    res.render('socket-test');
});

app.use(errorHandler.notFound);
app.use(errorHandler.errors);

const server = createServer(app);

const io = new Server(server);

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
    await redis.connectRedis();

    server.listen(PORT, () => {
        console.log('Server started on port', PORT);
    });
}

startServer();
