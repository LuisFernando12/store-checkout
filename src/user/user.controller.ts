import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBody, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CreateUserDTO } from './dto/create-user.dto.js';
import { type IUserService, UserService } from './user.service.js';

@Controller('user')
export class UserController {
  constructor(
    @Inject(UserService) private readonly userService: IUserService,
  ) {}
  @Post()
  @ApiBody({ type: CreateUserDTO })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'user created',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal Server Error',
  })
  async createUser(@Body() user: CreateUserDTO) {
    return await this.userService.createUser(user);
  }
  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: HttpStatus.OK, description: 'Found user' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal Server Error',
  })
  async findById(@Param('id') id: string) {
    return await this.userService.findById(id);
  }
}
