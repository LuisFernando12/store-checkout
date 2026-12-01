import {
  OrderEntity,
  OrderStatus,
} from '../../../src/order/db/order.entity.js';
import { CreateOrderDTO } from '../../../src/order/dto/create-order.js';
import { IOrderService } from '../../../src/order/order.service.js';

export class OrderServiceFake implements IOrderService {
  async createOrder(
    order: CreateOrderDTO,
    userEmail: string,
  ): Promise<OrderEntity> {
    return await Promise.resolve({
      id: 'fake-order-id',
      orderStatus: OrderStatus.PENDING,
      product: { id: order.productId },
      quantityProduct: order.quantityProduct,
      amount: order.amount,
      createdAt: new Date(),
      updatedAt: new Date(),
      user: { email: userEmail },
    } as unknown as OrderEntity);
  }
  async findById(id: string): Promise<OrderEntity> {
    return await Promise.resolve({
      id,
      orderStatus: OrderStatus.PENDING,
      product: { id: 'fake-product-id' },
      quantityProduct: 1,
      amount: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
      user: { email: 'fake-user@example.com' },
    } as unknown as OrderEntity);
  }
  async updateOrder(_orderStatus: OrderStatus, _id: string): Promise<void> {
    return await Promise.resolve();
  }
}
