import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
} from '@nestjs/common';
import { ApiBody, ApiResponse } from '@nestjs/swagger';
import { AuthService, type IAuthService } from './auth.service.js';
import { LoginDTO } from './dto/login.dto.js';
import { ResponseLoginDTO } from './dto/response-login.dto.js';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly authService: IAuthService,
  ) {}
  @ApiBody({ type: LoginDTO })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'successful login',
    type: ResponseLoginDTO,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'UNAUTHORIZED',
  })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() { email, password }: LoginDTO,
  ): Promise<ResponseLoginDTO> {
    return await this.authService.login({
      email,
      password,
    });
  }
}
