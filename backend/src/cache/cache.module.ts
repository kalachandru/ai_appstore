import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { CacheService } from './cache.service';
import { REDIS_CLIENT } from './cache.constants';

export { REDIS_CLIENT };

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const url = config.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
        const client = createClient({ url });
        client.on('error', (err) =>
          console.warn('[Redis] connection error:', err.message),
        );
        await client.connect().catch((err) =>
          console.warn('[Redis] failed to connect — caching disabled:', err.message),
        );
        return client;
      },
    },
    CacheService,
  ],
  exports: [REDIS_CLIENT, CacheService],
})
export class CacheAppModule {}
