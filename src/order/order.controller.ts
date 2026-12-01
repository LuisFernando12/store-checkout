import {
  Controller,
  Get,
  HttpStatus,
  Inject,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiParam, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '../auth/guard/auth.guard.js';
import { type IOrderService, OrderService } from './order.service.js';

@Controller('order')
export class OrderController {
  constructor(
    @Inject(OrderService) private readonly orderService: IOrderService,
  ) {}
  @UseGuards(AuthGuard)
  @Get(':id')
  @ApiParam({ name: 'id', type: String })
  @ApiResponse({ status: HttpStatus.OK, description: 'Successful found order' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Order not found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal Server Error',
  })
  async findById(@Param('id') id: string) {
    return await this.orderService.findById(id);
  }
}
