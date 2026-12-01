import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CredentialsService } from '../config/credentials.service.js';
import { UserEntity } from './db/user.entity.js';
import { UserRepository } from './db/user.repository.js';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  providers: [UserService, CredentialsService, UserRepository, UserEntity],
  controllers: [UserController],
  exports: [UserService, UserRepository],
})
export class UserModule {}
