import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from '@fastify/helmet';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false, trustProxy: true, bodyLimit: 100 * 1024 }),
  );

  const config = app.get(ConfigService);
  const prefix = config.get<string>('API_PREFIX', 'api');
  const isProd = config.get<string>('NODE_ENV') === 'production';
  const swaggerEnabled = config.get<boolean>('SWAGGER_ENABLED') ?? !isProd;

  // Enable strict default CSP in production; only relax CSP when Swagger UI is enabled
  await app.register(helmet, swaggerEnabled ? { contentSecurityPolicy: false } : {});

  const corsOrigins = config
    .get<string>('CORS_ORIGINS', '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (corsOrigins.length > 0) {
    app.enableCors({
      origin: corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
    });
  } else {
    app.enableCors({ origin: !isProd });
  }

  app.setGlobalPrefix(prefix, { exclude: ['health'] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();

  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('NestJS Fastify MySQL CRUD API')
      .setDescription('Products CRUD REST API built with NestJS, Fastify, TypeORM and MySQL')
      .setVersion('1.0.0')
      .addApiKey({ type: 'apiKey', name: 'x-api-key', in: 'header' }, 'api-key')
      .build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));
  }

  const port = config.get<number>('PORT', 3000);
  const host = config.get<string>('HOST', '0.0.0.0');
  await app.listen(port, host);

  const logger = new Logger('Bootstrap');
  if (isProd) {
    if (!config.get<string>('API_KEY')) {
      logger.warn('API_KEY is not set in production; API endpoints are unauthenticated.');
    }
    if (config.get<boolean>('DB_SYNCHRONIZE')) {
      logger.warn('DB_SYNCHRONIZE is enabled in production; disable after schema setup.');
    }
  }
  logger.log(`API running on http://localhost:${port}/${prefix}`);
  if (swaggerEnabled) {
    logger.log(`Swagger docs on http://localhost:${port}/docs`);
  }
}

void bootstrap();
