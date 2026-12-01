import { UserService } from '../../src/user/user.service.js';
import { CreateUserDTO } from '../../src/user/dto/create-user.dto.js';
import {
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CredentialServiceFake } from './mock/credential-service.fake.js';
import { UserRepositoryFake } from './mock/user-repository.fake.js';

describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const userRepositoryFake = new UserRepositoryFake();
    const credentialServiceFake = new CredentialServiceFake();
    service = new UserService(userRepositoryFake, credentialServiceFake);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  describe('createUser', () => {
    const user: CreateUserDTO = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'secret',
    };
    it('should create user with a hashed password', async () => {
      const result = await service.createUser({ ...user });
      expect(result).toHaveProperty('id');
      expect(result.password).toBe('secret');
    });
    it('should throw when user creation fails', async () => {
      const repository = new UserRepositoryFake();
      vi.spyOn(repository, 'createUser').mockRejectedValueOnce(new Error());
      service = new UserService(repository, new CredentialServiceFake());
      await expect(service.createUser({ ...user })).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
  describe('findById', () => {
    it('should find user', async () => {
      const result = await service.findById('fake-user-id');
      expect(result.id).toBe('fake-user-id');
    });
    it('should throw when user does not exist', async () => {
      const repository = new UserRepositoryFake();
      vi.spyOn(repository, 'findById').mockResolvedValueOnce(null);
      service = new UserService(repository, new CredentialServiceFake());
      await expect(service.findById('missing')).rejects.toThrow(
        NotFoundException,
      );
    });
    it('should throw when finding user fails', async () => {
      const repository = new UserRepositoryFake();
      vi.spyOn(repository, 'findById').mockRejectedValueOnce(new Error());
      service = new UserService(repository, new CredentialServiceFake());
      await expect(service.findById('id')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});
