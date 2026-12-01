import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CredentialsService } from '../config/credentials.service.js';
import { TokenModule } from '../token/token.module.js';
import { UserEntity } from '../user/db/user.entity.js';
import { UserRepository } from '../user/db/user.repository.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from './guard/auth.guard.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity]), TokenModule],
  controllers: [AuthController],
  providers: [AuthService, UserRepository, CredentialsService, AuthGuard],
  exports: [AuthGuard, UserRepository],
})
export class AuthModule {}
