import { rateLimit } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '../services/cacheServices.js';

export function createApiLimiter() {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,

        standardHeaders: true,
        legacyHeaders: false,

        store: new RedisStore({
            sendCommand: (...args: string[]) => redisClient.sendCommand(args)
        })
    });
}

export function createAuthLimiter() {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 5,

        standardHeaders: true,
        legacyHeaders: false,

        message: 'Too many authentication attempts. Please try again later.',

        store: new RedisStore({
            sendCommand: (...args: string[]) => redisClient.sendCommand(args),
            prefix: 'auth-limit:'
        })
    });
}