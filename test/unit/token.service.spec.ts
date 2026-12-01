import { InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from '../../src/token/token.service.js';

describe('TokenService', () => {
  let service: TokenService;
  let jwtService: JwtService;
  beforeEach(async () => {
    jwtService = {
      signAsync: vi.fn(),
      sign: vi.fn(),
      verify: vi.fn(),
      verifyAsync: vi.fn(),
      decode: vi.fn(),
    } as unknown as JwtService;
    service = new TokenService(jwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  it('should generate token and expiration timestamp', async () => {
    vi.spyOn(jwtService, 'signAsync').mockResolvedValueOnce('signed-token');
    service = new TokenService(jwtService);
    const originalExpiration = process.env.ACCESS_TOKEN_EXPIRES_IN;
    process.env.ACCESS_TOKEN_EXPIRES_IN = '2min';
    try {
      const before = Date.now();
      const result = await service.generateToken({
        sub: 'user-id',
        username: 'john@example.com',
      });
      const expiration = Date.parse(result.expiresAt);
      expect(result.accessToken).toBe('signed-token');
      expect(expiration).toBeGreaterThanOrEqual(before + 120_000);
      expect(expiration).toBeLessThanOrEqual(Date.now() + 120_000);
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 'user-id',
        username: 'john@example.com',
      });
    } finally {
      if (originalExpiration === undefined)
        delete process.env.ACCESS_TOKEN_EXPIRES_IN;
      else process.env.ACCESS_TOKEN_EXPIRES_IN = originalExpiration;
    }
  });
  it('should reject unsupported expiration values', async () => {
    const originalExpiration = process.env.ACCESS_TOKEN_EXPIRES_IN;
    process.env.ACCESS_TOKEN_EXPIRES_IN = '2h';
    try {
      await expect(
        service.generateToken({ sub: 'user-id', username: 'john@example.com' }),
      ).rejects.toThrow(InternalServerErrorException);
    } finally {
      if (originalExpiration === undefined)
        delete process.env.ACCESS_TOKEN_EXPIRES_IN;
      else process.env.ACCESS_TOKEN_EXPIRES_IN = originalExpiration;
    }
  });
});
