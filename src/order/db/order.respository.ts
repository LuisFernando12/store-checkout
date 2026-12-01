import { ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrderDTO } from '../dto/create-order.js';
import { OrderEntity, OrderStatus } from './order.entity.js';

export interface IOrderRepository {
  createOrder(order: CreateOrderDTO, userEmail: string): Promise<OrderEntity>;
  findById(id: string): Promise<OrderEntity | null>;
  updateOrder(orderStatus: OrderStatus, id: string): Promise<void>;
}

export class OrderRepository implements IOrderRepository {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly repository: Repository<OrderEntity>,
  ) {}
  async createOrder(
    order: CreateOrderDTO,
    userEmail: string,
  ): Promise<OrderEntity> {
    const orderDB = this.repository.create({
      product: { id: order.productId },
      quantityProduct: order.quantityProduct,
      amount: order.amount,
      user: {
        email: userEmail,
      },
    });
    return await this.repository.save(orderDB);
  }
  async findById(id: string): Promise<OrderEntity | null> {
    return await this.repository.findOne({
      where: {
        id: id,
      },
      relations: {
        product: true,
        user: true,
      },
      select: {
        user: {
          email: true,
          name: true,
          createdAt: true,
          password: false,
          updatedAt: true,
        },
      },
    });
  }
  async updateOrder(orderStatus: OrderStatus, id: string): Promise<void> {
    const updateOrderDB = await this.repository.update(
      { id, orderStatus: OrderStatus.PENDING },
      {
        orderStatus: orderStatus,
      },
    );
    if (updateOrderDB.affected === 0) {
      throw new ConflictException('Order is no longer pending');
    }
  }
}
