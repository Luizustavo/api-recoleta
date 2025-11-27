import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TelemetryModule } from './infrastructure/telemetry/telemetry.module';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { PresentationModule } from './infrastructure/presentation/presentation.module';
import { CacheCleanerService } from './infrastructure/presentation/cache/cache-cleaner.service';
import { upstashStore } from './infrastructure/presentation/cache/upstash.cache';
import { RedisModule } from './infrastructure/presentation/redis/redis.module';
import { APP_INTERCEPTOR } from '@nestjs/core'; 
import { RedisCacheInterceptor } from './infrastructure/presentation/interceptors/cache.interceptor';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    CacheModule.register({
      isGlobal: true,
      store: upstashStore({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      }),
      ttl: 300,
    }),
    TelemetryModule,
    PersistenceModule,
    PresentationModule,
    RedisModule
  ],
  providers: [
     {
      provide: APP_INTERCEPTOR,
      useClass: RedisCacheInterceptor,
    },
    CacheCleanerService,
  ],
  exports: [
    CacheCleanerService,
  ],
})
export class AppModule { }
