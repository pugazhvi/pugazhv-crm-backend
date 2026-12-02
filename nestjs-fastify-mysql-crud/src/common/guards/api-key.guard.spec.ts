import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ApiKeyGuard } from './api-key.guard';

describe('ApiKeyGuard', () => {
  const VALID_KEY = 'a'.repeat(32);

  function createContext(headers: Record<string, string | string[] | undefined>): ExecutionContext {
    return {
      getHandler: () => (() => undefined),
      getClass: () => class DummyController {},
      switchToHttp: () => ({
        getRequest: () => ({ headers }),
      }),
    } as unknown as ExecutionContext;
  }

  function createGuard(apiKey: string, isPublic = false): ApiKeyGuard {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(isPublic),
    } as unknown as Reflector;
    const config = {
      get: jest.fn((key: string, fallback?: string) => (key === 'API_KEY' ? apiKey : fallback)),
    } as unknown as ConfigService;
    return new ApiKeyGuard(reflector, config);
  }

  it('bypasses API key check on @Public() routes even when API_KEY is configured', () => {
    const guard = createGuard(VALID_KEY, true);
    expect(guard.canActivate(createContext({}))).toBe(true);
  });

  it('allows requests when API_KEY is empty/unset', () => {
    const guard = createGuard('', false);
    expect(guard.canActivate(createContext({}))).toBe(true);
  });

  it('allows requests when x-api-key header matches API_KEY', () => {
    const guard = createGuard(VALID_KEY, false);
    expect(guard.canActivate(createContext({ 'x-api-key': VALID_KEY }))).toBe(true);
  });

  it('throws UnauthorizedException when x-api-key header is missing', () => {
    const guard = createGuard(VALID_KEY, false);
    expect(() => guard.canActivate(createContext({}))).toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when x-api-key header is wrong', () => {
    const guard = createGuard(VALID_KEY, false);
    expect(() => guard.canActivate(createContext({ 'x-api-key': 'b'.repeat(32) }))).toThrow(
      UnauthorizedException,
    );
  });

  it('throws UnauthorizedException when x-api-key header has a different length', () => {
    const guard = createGuard(VALID_KEY, false);
    expect(() => guard.canActivate(createContext({ 'x-api-key': 'short-key' }))).toThrow(
      UnauthorizedException,
    );
  });
});
