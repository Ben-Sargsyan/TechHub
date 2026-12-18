import { createClient } from 'redis';
import {redis_v1} from "googleapis";

const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err.message);
});

export default {
    async connectRedis() {
        try {
            if (redisClient.isOpen) {
                return;
            }

            await redisClient.connect();

            console.log('Redis Client Connected');
        } catch (e) {
            console.error('Redis connection failed:', e.message);
            console.log('TechHub will continue without Redis cache.');
        }
    },

    async getCache(key) {
        if (!redisClient.isReady) {
            return null;
        }

        try {
            const data = await redisClient.get(key);

            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Redis GET error:', e.message);
            return null;
        }
    },

    async setCache(key, value, ttl = 60) {
        if (!redisClient.isReady) {
            return;
        }

        try {
            await redisClient.set(
                key,
                JSON.stringify(value),
                { EX: ttl }
            );
        } catch (e) {
            console.error('Redis SET error:', e.message);
        }
    },

    async deleteCache(key) {
        if (!redisClient.isReady) {
            return;
        }

        try {
            await redisClient.del(key);
        } catch (e) {
            console.error('Redis DELETE error:', e.message);
        }
    },

    async deleteCacheByPattern(pattern) {
        if (!redisClient.isReady) {
            return;
        }

        try {
            for await (const key of redisClient.scanIterator({
                MATCH: pattern,
                COUNT: 100,
            })) {
                await redisClient.del(key);
            }

            console.log(`Redis cache cleared: ${pattern}`);
        } catch (e) {
            console.error('Redis DELETE BY PATTERN error:', e.message);
        }
    }
};
