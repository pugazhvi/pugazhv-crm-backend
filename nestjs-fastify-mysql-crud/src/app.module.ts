import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiKeyGuard } from './common/guards/api-key.guard';
import { envValidationSchema } from './config/env.validation';
import { HealthModule } from './health/health.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('RATE_LIMIT_TTL_MS', 60000),
          limit: config.get<number>('RATE_LIMIT_MAX', 100),
        },
      ],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: config.get<boolean>('DB_SYNCHRONIZE'),
        logging: config.get<boolean>('DB_LOGGING'),
        charset: 'utf8mb4',
        timezone: 'Z',
        retryAttempts: 10,
        retryDelay: 3000,
        ...(config.get<boolean>('DB_SSL')
          ? { ssl: { rejectUnauthorized: config.get<boolean>('DB_SSL_REJECT_UNAUTHORIZED', true) } }
          : {}),
        extra: {
          connectionLimit: config.get<number>('DB_POOL_SIZE'),
          // MySQL 8 uses caching_sha2_password; without TLS the driver must be allowed
          // to fetch the server's RSA key. Fine on a private network (docker compose).
          allowPublicKeyRetrieval: config.get<boolean>('DB_ALLOW_PUBLIC_KEY_RETRIEVAL'),
        },
      }),
    }),
    HealthModule,
    ProductsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: ApiKeyGuard },
  ],
})
export class AppModule {}
