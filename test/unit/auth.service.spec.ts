import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../../src/auth/auth.service.js';
import { ICredentialsService } from '../../src/config/credentials.service.js';
import { ITokenService } from '../../src/token/token.service.js';
import { IUserRepository } from '../../src/user/db/user.repository.js';
import { CredentialServiceFake } from './mock/credential-service.fake.js';
import { TokenServiceFake } from './mock/token-service.fake.js';
import { UserRepositoryFake } from './mock/user-repository.fake.js';

describe('AuthService', () => {
  let service: AuthService;
  let userRespositoryFake: IUserRepository;
  let credentialServiceFake: ICredentialsService;
  let tokenServiceFake: ITokenService;

  beforeEach(async () => {
    userRespositoryFake = new UserRepositoryFake();
    credentialServiceFake = new CredentialServiceFake();
    tokenServiceFake = new TokenServiceFake();
    service = new AuthService(
      userRespositoryFake,
      credentialServiceFake,
      tokenServiceFake,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  describe('login', () => {
    it('should return a token for valid credentials', async () => {
      await expect(
        service.login({ email: 'john@example.com', password: 'fake-password' }),
      ).resolves.toHaveProperty('accessToken', 'access_toke_fake');
    });
    it('should reject an unknown email', async () => {
      vi.spyOn(userRespositoryFake, 'findByEmail').mockResolvedValueOnce(null);
      await expect(
        service.login({ email: 'missing@example.com', password: 'secret' }),
      ).rejects.toThrow(UnauthorizedException);
    });
    it('should reject an incorrect password', async () => {
      await expect(
        service.login({ email: 'john@example.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
