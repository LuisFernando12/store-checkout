import { UserEntity } from '../../../src/user/db/user.entity.js';
import { IUserRepository } from '../../../src/user/db/user.repository.js';

export class UserRepositoryFake implements IUserRepository {
  async createUser(user: UserEntity): Promise<UserEntity> {
    return await Promise.resolve({
      id: 'user-fake-id',
      name: user.name,
      email: user.email,
      password: user.password,
    } as UserEntity);
  }
  async findById(id: string): Promise<UserEntity | null> {
    return await Promise.resolve({
      id: id,
      name: 'fake-name',
      email: 'fake-email',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as UserEntity);
  }
  async findByEmail(email: string): Promise<UserEntity | null> {
    return await Promise.resolve({
      id: 'user-fake-id',
      name: 'fake-name',
      email: email,
      password: 'fake-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as UserEntity);
  }
}
