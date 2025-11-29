import { Redis } from '@upstash/redis';

export function upstashStore(options: { url: string; token: string }): any {

    const redis = new Redis({
        url: options.url,
        token: options.token,
    });

    return {
        name: 'upstash',

        async get<T>(key: string): Promise<T | undefined> {
            return (await redis.get(key)) ?? undefined;
        },

        async set<T>(key: string, value: T, ttl?: number): Promise<void> {
            if (ttl) {
                await redis.set(key, value, { ex: ttl });
            } else {
                await redis.set(key, value);
            }
        },

        async del(key: string): Promise<void> {
            await redis.del(key);
        },

        async reset(): Promise<void> {
            return;
        },
    };
}
