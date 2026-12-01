import { UserEntity } from '../../../src/user/db/user.entity.js';
import { CreateUserDTO } from '../../../src/user/dto/create-user.dto.js';
import { IUserService } from '../../../src/user/user.service.js';

export class UserServiceFake implements IUserService {
  async createUser(user: CreateUserDTO): Promise<UserEntity> {
    return await Promise.resolve({
      id: 'user-fake-id',
      name: user.name,
      email: user.email,
      password: user.password,
    } as UserEntity);
  }
  async findById(id: string): Promise<UserEntity> {
    return await Promise.resolve({
      id: id,
      name: 'fake-name',
      email: 'fake-email',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as UserEntity);
  }
}
