import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity.js';

export interface IUserRepository {
  createUser(user: UserEntity): Promise<UserEntity>;
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
}
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {}
  async createUser(user: UserEntity): Promise<UserEntity> {
    return await this.repository.save(user);
  }
  async findById(id: string): Promise<UserEntity | null> {
    return await this.repository.findOne({
      where: { id: id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
  async findByEmail(email: string): Promise<UserEntity | null> {
    return await this.repository.findOne({ where: { email: email } });
  }
}
