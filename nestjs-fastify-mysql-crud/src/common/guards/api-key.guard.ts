import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { createHash, timingSafeEqual } from 'crypto';
import { FastifyRequest } from 'fastify';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

/**
 * Enforces `x-api-key` authentication when `API_KEY` is configured.
 * Routes decorated with `@Public()` bypass this check.
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const configuredKey = this.config.get<string>('API_KEY', '');
    if (!configuredKey) {
      return true;
    }

    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const providedKey = request.headers['x-api-key'];
    if (typeof providedKey !== 'string' || providedKey.length === 0) {
      throw new UnauthorizedException('Invalid or missing API key');
    }

    // Hash both inputs so timingSafeEqual always compares fixed-length digests.
    const expectedDigest = createHash('sha256').update(configuredKey).digest();
    const providedDigest = createHash('sha256').update(providedKey).digest();
    if (!timingSafeEqual(expectedDigest, providedDigest)) {
      throw new UnauthorizedException('Invalid or missing API key');
    }

    return true;
  }
}
