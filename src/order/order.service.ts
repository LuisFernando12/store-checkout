import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { OrderEntity, OrderStatus } from './db/order.entity.js';
import {
  type IOrderRepository,
  OrderRepository,
} from './db/order.respository.js';
import { CreateOrderDTO } from './dto/create-order.js';
export interface IOrderService {
  createOrder(order: CreateOrderDTO, userEmail: string): Promise<OrderEntity>;
  findById(id: string): Promise<OrderEntity>;
  updateOrder(orderStatus: OrderStatus, id: string): Promise<void>;
}
@Injectable()
export class OrderService implements IOrderService {
  constructor(
    @Inject(OrderRepository) private readonly orderRepository: IOrderRepository,
  ) {}
  async createOrder(
    order: CreateOrderDTO,
    userEmail: string,
  ): Promise<OrderEntity> {
    try {
      return await this.orderRepository.createOrder(order, userEmail);
    } catch {
      throw new InternalServerErrorException('Error to create order');
    }
  }
  async findById(id: string): Promise<OrderEntity> {
    try {
      const orderDB = await this.orderRepository.findById(id);
      if (!orderDB) throw new NotFoundException('Order not found');
      return orderDB;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error to find order');
    }
  }
  async updateOrder(orderStatus: OrderStatus, id: string): Promise<void> {
    try {
      await this.orderRepository.updateOrder(orderStatus, id);
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      throw new InternalServerErrorException('Error to update order');
    }
  }
}
