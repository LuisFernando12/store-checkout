import { ICredentialsService } from '../../../src/config/credentials.service.js';

export class CredentialServiceFake implements ICredentialsService {
  async hashPassword(password: string): Promise<string> {
    return await Promise.resolve(password);
  }
  async checkPassword(password: string, storedHash: string): Promise<boolean> {
    if (password !== storedHash) return Promise.resolve(false);
    return Promise.resolve(true);
  }
}
