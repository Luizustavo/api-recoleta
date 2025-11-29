
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  Inject,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import Redis from 'ioredis';

@Injectable()
export class RedisCacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RedisCacheInterceptor.name);

  private readonly ttlSeconds = 60;

  constructor(
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
  ) { }

  private generateCacheKey(context: ExecutionContext): string {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id || 'anonymous';
    const path = request.path;

    const query = request.query || {};
    const sortedQuery: Record<string, string> = {};
    Object.keys(query)
      .sort((a, b) => a.localeCompare(b))
      .forEach((key) => {
        sortedQuery[key] = String(query[key]);
      });


    return `cache:${userId}:${path}:${JSON.stringify(sortedQuery)}`;
  }

  async intercept(
    context: ExecutionContext,
    next: CallHandler<any>,
  ): Promise<Observable<any>> {
    const cacheKey = this.generateCacheKey(context);

    try {
      const cached = await this.redisClient.get(cacheKey);
      if (typeof cached === 'string' && cached.length > 0) {
        this.logger.log(`CACHE HIT → ${cacheKey}`);
        return of(JSON.parse(cached));
      }
      this.logger.log(`CACHE MISS → ${cacheKey}`);
    } catch (err: any) {
      this.logger.error(`Erro ao acessar Redis: ${err.message}`);
    }

    return next.handle().pipe(
      tap(async (data) => {
        try {
          await this.redisClient.set(cacheKey, JSON.stringify(data), 'EX', this.ttlSeconds);
          this.logger.log(`CACHE SET → ${cacheKey}`);
        } catch (err: any) {
          this.logger.error(`Erro ao salvar cache: ${err.message}`);
        }
      }),
    );
  }
}
