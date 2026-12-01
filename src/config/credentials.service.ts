import { Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';

export interface ICredentialsService {
  hashPassword(password: string): Promise<string>;
  checkPassword(password: string, storedHash: string): Promise<boolean>;
}

@Injectable()
export class CredentialsService implements ICredentialsService {
  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 14);
  }

  async checkPassword(password: string, storedHash: string): Promise<boolean> {
    return await bcrypt.compare(password, storedHash);
  }
}
