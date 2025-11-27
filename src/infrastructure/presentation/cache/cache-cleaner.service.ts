import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class CacheCleanerService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async clearUserCache(userId: string) {
    if (!userId) return;

    const userKeysKey = `user-cache-keys:${userId}`;
    const keys: string[] = (await this.cacheManager.get(userKeysKey)) || [];

    for (const key of keys) {
      await this.cacheManager.del(key);
    }

    await this.cacheManager.del(userKeysKey);
  }

  async registerUserCacheKey(userId: string, key: string) {
    if (!userId || !key) return;

    const userKeysKey = `user-cache-keys:${userId}`;
    const keys: string[] = (await this.cacheManager.get(userKeysKey)) || [];

    if (!keys.includes(key)) {
      keys.push(key);
      await this.cacheManager.set(userKeysKey, keys);
    }
  }
}
