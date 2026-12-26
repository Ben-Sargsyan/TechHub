import { createClient } from 'redis';

type CacheValue = unknown;

type CacheServices = {
    connectRedis(): Promise<void>;
    getCache(key: string): Promise<CacheValue | null>;
    setCache(key: string, value: CacheValue, ttl?: number): Promise<void>;
    deleteCache(key: string): Promise<void>;
    deleteCacheByPattern(pattern: string): Promise<void>;
};

export const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('error', (err: Error) => {
    console.error('Redis Client Error:', err.message);
});

const cacheServices: CacheServices = {
    async connectRedis(): Promise<void> {
        try {
            if (redisClient.isOpen) {
                return;
            }

            await redisClient.connect();

            console.log('Redis Client Connected');
        } catch (error: unknown) {
            const message = error instanceof Error
                ? error.message
                : String(error);

            console.error('Redis connection failed:', message);
            console.log('TechHub will continue without Redis cache.');
        }
    },

    async getCache(key: string): Promise<CacheValue | null> {
        if (!redisClient.isReady) {
            return null;
        }

        try {
            const data = await redisClient.get(key);

            return data ? JSON.parse(data) as CacheValue : null;
        } catch (error: unknown) {
            const message = error instanceof Error
                ? error.message
                : String(error);

            console.error('Redis GET error:', message);

            return null;
        }
    },

    async setCache(
        key: string,
        value: CacheValue,
        ttl: number = 60
    ): Promise<void> {
        if (!redisClient.isReady) {
            return;
        }

        try {
            await redisClient.set(
                key,
                JSON.stringify(value),
                { EX: ttl }
            );
        } catch (error: unknown) {
            const message = error instanceof Error
                ? error.message
                : String(error);

            console.error('Redis SET error:', message);
        }
    },

    async deleteCache(key: string): Promise<void> {
        if (!redisClient.isReady) {
            return;
        }

        try {
            await redisClient.del(key);
        } catch (error: unknown) {
            const message = error instanceof Error
                ? error.message
                : String(error);

            console.error('Redis DELETE error:', message);
        }
    },

    async deleteCacheByPattern(pattern: string): Promise<void> {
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
        } catch (error: unknown) {
            const message = error instanceof Error
                ? error.message
                : String(error);

            console.error('Redis DELETE BY PATTERN error:', message);
        }
    },
};

export default cacheServices;
