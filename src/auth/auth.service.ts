import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  CredentialsService,
  type ICredentialsService,
} from '../config/credentials.service.js';
import { type ITokenService, TokenService } from '../token/token.service.js';
import {
  type IUserRepository,
  UserRepository,
} from '../user/db/user.repository.js';
import { LoginDTO } from './dto/login.dto.js';
import { ResponseLoginDTO } from './dto/response-login.dto.js';
export interface IAuthService {
  login({ email, password }: LoginDTO): Promise<ResponseLoginDTO>;
}
@Injectable()
export class AuthService implements IAuthService {
  constructor(
    @Inject(UserRepository) private readonly userRepository: IUserRepository,
    @Inject(CredentialsService)
    private readonly credentialsService: ICredentialsService,
    @Inject(TokenService) private readonly tokenService: ITokenService,
  ) {}
  async login({ email, password }: LoginDTO): Promise<ResponseLoginDTO> {
    const userDB = await this.userRepository.findByEmail(email);
    if (
      !userDB ||
      !(await this.credentialsService.checkPassword(password, userDB.password))
    ) {
      throw new UnauthorizedException('Email or Password incorrect !');
    }
    return await this.tokenService.generateToken({
      sub: userDB.id,
      username: userDB.email,
    });
  }
}
