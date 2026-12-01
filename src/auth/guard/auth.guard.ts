import {
  CanActivate,
  ExecutionContext,
  Inject,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import {
  type IUserRepository,
  UserRepository,
} from '../../user/db/user.repository.js';
interface TokenDecode {
  sub: string;
  username: string;
  iat: number;
  exp: number;
}
export interface IUserRequest {
  name: string;
  sub: string;
  email: string;
  createdAt: Date;
}
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(JwtService) private readonly jwtService: JwtService,
    @Inject(UserRepository)
    private readonly userRepository: IUserRepository,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }
    try {
      const decoded = await this.jwtService.verifyAsync<TokenDecode>(token, {
        secret: process.env.JWT_SECRET,
      });
      if (!decoded) {
        throw new UnauthorizedException('Invalid token');
      }

      const userDB = await this.userRepository.findByEmail(decoded.username);
      if (!userDB) {
        throw new UnauthorizedException('Unauthorized');
      }

      const user: IUserRequest = {
        name: userDB.name,
        sub: userDB.id,
        email: userDB.email,
        createdAt: userDB.createdAt,
      };
      request['user'] = user;
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid token');
    }
  }
  private extractTokenFromHeader(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return null;
    }
    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : null;
  }
}
