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
    new FastifyAdapter({ logger: false, trustProxy: true }),
  );

  const config = app.get(ConfigService);
  const prefix = config.get<string>('API_PREFIX', 'api');

  // Security headers (CSP disabled so Swagger UI's inline assets load)
  await app.register(helmet, { contentSecurityPolicy: false });
  app.enableCors();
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

  const swaggerConfig = new DocumentBuilder()
    .setTitle('NestJS Fastify MySQL CRUD API')
    .setDescription('Products CRUD REST API built with NestJS, Fastify, TypeORM and MySQL')
    .setVersion('1.0.0')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  const port = config.get<number>('PORT', 3000);
  const host = config.get<string>('HOST', '0.0.0.0');
  await app.listen(port, host);

  const logger = new Logger('Bootstrap');
  logger.log(`API running on http://localhost:${port}/${prefix}`);
  logger.log(`Swagger docs on http://localhost:${port}/docs`);
}

void bootstrap();
