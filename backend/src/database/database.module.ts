import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

export const DB_POOL = 'DB_POOL';

@Global()
@Module({
  providers: [
    {
      provide: DB_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const useSSL = !!(process.env.RAILWAY_ENVIRONMENT || config.get<string>('NODE_ENV') === 'production');
        const pool = new Pool({
          connectionString: config.get<string>('DATABASE_URL'),
          ssl: useSSL ? { rejectUnauthorized: false } : false,
          max: 20,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 2000,
        });
        pool.on('error', (err) => {
          console.error('Unexpected DB pool error', err);
        });
        return pool;
      },
    },
  ],
  exports: [DB_POOL],
})
export class DatabaseModule {}
