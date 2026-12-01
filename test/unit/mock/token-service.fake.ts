import { ITokenService } from '../../../src/token/token.service.js';

export class TokenServiceFake implements ITokenService {
  async generateToken(
    _payload: any,
  ): Promise<{ accessToken: string; expiresAt: string }> {
    return await Promise.resolve({
      accessToken: 'access_toke_fake',
      expiresAt: new Date().toISOString(),
    });
  }
}
