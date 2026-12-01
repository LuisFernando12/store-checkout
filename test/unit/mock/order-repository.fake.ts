import {
  OrderEntity,
  OrderStatus,
} from '../../../src/order/db/order.entity.js';
import { IOrderRepository } from '../../../src/order/db/order.respository.js';
import { CreateOrderDTO } from '../../../src/order/dto/create-order.js';

export class OrderRepositoryFake implements IOrderRepository {
  async createOrder(
    order: CreateOrderDTO,
    userEmail: string,
  ): Promise<OrderEntity> {
    return await Promise.resolve({
      id: 'fake-order-id',
      orderStatus: 'PEDNDING',
      product: {
        id: order.productId,
      },
      quantityProduct: order.quantityProduct,
      amount: order.amount,
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        email: userEmail,
      },
    } as unknown as OrderEntity);
  }
  async findById(id: string): Promise<OrderEntity | null> {
    return await Promise.resolve({
      id: id,
      orderStatus: 'PEDNDING',
      product: {
        id: 'fake-product-id',
      },
      quantityProduct: 1,
      amount: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        email: 'fake-user-email',
      },
    } as unknown as OrderEntity);
  }
  async updateOrder(_orderStatus: OrderStatus, _id: string): Promise<void> {
    return;
  }
}
