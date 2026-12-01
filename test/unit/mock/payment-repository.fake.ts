import {
  PaymentEntity,
  PaymentStatus,
} from '../../../src/payment/db/payment.entity.js';
import { IPaymentRepository } from '../../../src/payment/db/payment.repository.js';
import { CreatePaymentDTO } from '../../../src/payment/payment.service.js';

export class PaymentRepositoryFake implements IPaymentRepository {
  async createPayment(payment: CreatePaymentDTO): Promise<PaymentEntity> {
    return await Promise.resolve({
      id: 'fake-payment-id',
      order: {
        id: payment.orderId,
      },
      gateway: payment.gateway,
      externalId: null,
      method: payment.method,
      amount: payment.amount,
      paymentStatus: 'PENDING',
      pixCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as unknown as PaymentEntity);
  }
  async findById(id: string): Promise<PaymentEntity | null> {
    return await Promise.resolve({
      id: id,
      order: {
        id: 'fake-order-id',
      },
      gateway: 'KAKE_GATEWAY',
      externalId: null,
      method: 'PIX',
      amount: 10,
      paymentStatus: 'PENDING',
      pixCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as unknown as PaymentEntity);
  }
  async updatePaymentStatus(
    _id: string,
    _paymentStatus: PaymentStatus,
  ): Promise<void> {
    return await Promise.resolve();
  }
  async updatePayment(
    _id: string,
    _payload: Partial<PaymentEntity>,
  ): Promise<void> {
    return await Promise.resolve();
  }
}
