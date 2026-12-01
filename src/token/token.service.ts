import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { StringValue } from './type/string-value.type.js';
interface PayloadToken {
  sub: string;
  username: string;
}
export interface ITokenService {
  generateToken(payload: PayloadToken): Promise<{
    accessToken: string;
    expiresAt: string;
  }>;
}
@Injectable()
export class TokenService implements ITokenService {
  constructor(private readonly jwtService: JwtService) {}
  private generateExpireAt(seconds: number): number {
    const expiresAt = new Date(Date.now() + seconds * 1000);
    return expiresAt.valueOf();
  }
  private covertStringValueToSeconds(value: StringValue): number {
    const removeLetter = (s: string) => s.replace(/[a-zA-Z]/g, '');
    if (value.endsWith('s') || value.endsWith('sec')) {
      return Number(removeLetter(value));
    }
    if (value.endsWith('m') || value.endsWith('min')) {
      return Number(removeLetter(value)) * 60;
    }
    throw new InternalServerErrorException(
      `Unsupported expiration value: ${value}`,
    );
  }
  async generateToken(payload: PayloadToken): Promise<{
    accessToken: string;
    expiresAt: string;
  }> {
    const secondsCoverted = this.covertStringValueToSeconds(
      (process.env.ACCESS_TOKEN_EXPIRES_IN as StringValue) ?? '120s',
    );
    const expiresAt = this.generateExpireAt(secondsCoverted);
    const accessToken = await this.jwtService.signAsync(payload);
    return {
      accessToken,
      expiresAt: new Date(expiresAt).toISOString(),
    };
  }
}
