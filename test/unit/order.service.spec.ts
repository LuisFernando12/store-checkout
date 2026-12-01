import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus } from '../../src/order/db/order.entity.js';
import { IOrderRepository } from '../../src/order/db/order.respository.js';
import { CreateOrderDTO } from '../../src/order/dto/create-order.js';
import { OrderService } from '../../src/order/order.service.js';
import { OrderRepositoryFake } from './mock/order-repository.fake.js';

describe('OrderService', () => {
  let service: OrderService;
  let orderRepositoryFake: IOrderRepository;
  beforeEach(async () => {
    orderRepositoryFake = new OrderRepositoryFake();
    service = new OrderService(orderRepositoryFake);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  describe('CreateOrder', () => {
    const order: CreateOrderDTO = {
      productId: 'fake-product-id',
      quantityProduct: 1,
      amount: 10,
    };
    const userEmail = 'john.doe@example.com';
    it('should create order', async () => {
      const result = await service.createOrder(order, userEmail);
      expect(result).haveOwnProperty('orderStatus');
      expect(result.orderStatus).toEqual('PEDNDING');
    });
    it('should throw error to create order', async () => {
      vi.spyOn(orderRepositoryFake, 'createOrder').mockRejectedValueOnce(
        new InternalServerErrorException('Error to create order'),
      );
      const promise = service.createOrder(order, userEmail);
      await expect(promise).rejects.toThrow('Error to create order');
    });
  });
  describe('findById', () => {
    const orderId = 'fake-order-id';
    it('should find order', async () => {
      const result = await service.findById(orderId);
      expect(result).haveOwnProperty('id');
      expect(result.createdAt).instanceOf(Date);
    });
    it('should throw error not found order', async () => {
      vi.spyOn(orderRepositoryFake, 'findById').mockResolvedValueOnce(null);
      const promise = service.findById(orderId);
      await expect(promise).rejects.instanceOf(NotFoundException);
      await expect(promise).rejects.toThrow('Order not found');
    });
    it('should throw error to find order', async () => {
      vi.spyOn(orderRepositoryFake, 'findById').mockRejectedValueOnce(
        new InternalServerErrorException('Error to find order'),
      );
      const promise = service.findById(orderId);
      await expect(promise).rejects.toThrow('Error to find order');
    });
  });
  describe('updateOrder', () => {
    const orderId = 'fake-order-id';
    it('should update order', async () => {
      const orderRepository = vi.spyOn(orderRepositoryFake, 'updateOrder');
      await service.updateOrder(OrderStatus.PAID, orderId);
      expect(orderRepository).toHaveBeenCalled();
    });
    it('should throw erro to update order', async () => {
      vi.spyOn(orderRepositoryFake, 'updateOrder').mockRejectedValueOnce(
        new ConflictException('Order is no longer pending'),
      );
      const promise = service.updateOrder(OrderStatus.PAID, orderId);
      await expect(promise).rejects.toThrow('Order is no longer pending');
    });
    it('should throw erro to update order', async () => {
      vi.spyOn(orderRepositoryFake, 'updateOrder').mockRejectedValueOnce(
        new InternalServerErrorException('Error to update order'),
      );
      const promise = service.updateOrder(OrderStatus.PAID, orderId);
      await expect(promise).rejects.toThrow('Error to update order');
    });
  });
});
