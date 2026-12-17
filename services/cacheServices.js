import { createClient } from 'redis';

const {REDIS_URL} = process.env;

const redisClient = createClient({
    url: REDIS_URL,
});

redisClient.on('error', (err) => {
    console.error('Redis Client Error: ', err);
});

let isConnected = false;

export default {
    async connectRedis() {
        try {
            await redisClient.connect();

            isConnected = true;

            console.log('Redis Client Connected');
        } catch (e) {
            isConnected = false;

            console.error('Redis connection failed:', e.message);
            console.log('TechHub will continue without Redis cache.');
        }
    },

    async getCache(key) {
        if (!isConnected) {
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
        if (!isConnected) {
            return null;
        }

        try {
            await redisClient.set(
                key,
                JSON.stringify(value),
                {
                    EX: ttl,
                }
            );
        } catch (e) {
            console.error('Redis SET error:', e.message);
        }
    },

    async deleteCache(key) {
        if (!isConnected) {
            return null;
        }

        try {
            await redisClient.del(key);
        } catch (e) {
            console.error('Redis DELETE error:', e.message);
        }
    }
}