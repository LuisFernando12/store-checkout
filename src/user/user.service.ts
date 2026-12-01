import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  CredentialsService,
  type ICredentialsService,
} from '../config/credentials.service.js';
import { UserEntity } from './db/user.entity.js';
import { UserRepository, type IUserRepository } from './db/user.repository.js';
import { CreateUserDTO } from './dto/create-user.dto.js';
export interface IUserService {
  createUser(user: CreateUserDTO): Promise<UserEntity>;
  findById(id: string): Promise<UserEntity>;
}
@Injectable()
export class UserService implements IUserService {
  constructor(
    @Inject(UserRepository) private readonly userRepository: IUserRepository,
    @Inject(CredentialsService)
    private readonly credentialService: ICredentialsService,
  ) {}
  async createUser(user: CreateUserDTO): Promise<UserEntity> {
    try {
      user.password = await this.credentialService.hashPassword(user.password);
      return await this.userRepository.createUser(user as UserEntity);
    } catch {
      throw new InternalServerErrorException('Error to create user. ');
    }
  }
  async findById(id: string): Promise<UserEntity> {
    try {
      const userDB = await this.userRepository.findById(id);
      if (!userDB) throw new NotFoundException('User not found');
      return userDB;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error fetching user.');
    }
  }
}
