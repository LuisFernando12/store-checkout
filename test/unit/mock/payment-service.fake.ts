import {
  PaymentEntity,
  PaymentStatus,
} from '../../../src/payment/db/payment.entity.js';
import {
  CreatePaymentDTO,
  IPaymentService,
} from '../../../src/payment/payment.service.js';

export class PaymentServiceFake implements IPaymentService {
  async createPayment(payment: CreatePaymentDTO): Promise<PaymentEntity> {
    return await Promise.resolve({
      id: 'fake-id',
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
  async findById(id: string): Promise<PaymentEntity> {
    return await Promise.resolve({
      id: id,
      order: {
        id: 'fake-order-id',
      },
      gateway: 'FAKE_GATEWAY',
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
