import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import {
  PaymentEntity,
  PaymentStatus,
} from '../../src/payment/db/payment.entity.js';
import { IPaymentRepository } from '../../src/payment/db/payment.repository.js';
import { PaymentService } from '../../src/payment/payment.service.js';
import { PaymentRepositoryFake } from './mock/payment-repository.fake.js';

describe('PaymentService', () => {
  let service: PaymentService;
  let paymentRepositoryFake: IPaymentRepository;

  beforeEach(async () => {
    paymentRepositoryFake = new PaymentRepositoryFake();
    service = new PaymentService(paymentRepositoryFake);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
  describe('createPayment', () => {
    const payment = {
      orderId: 'order-id',
      gateway: 'JUNTOS_SE_FAZ' as const,
      method: 'PIX' as const,
      amount: 10,
    };
    it('should create payment', async () => {
      const result = await service.createPayment(payment);
      expect(result.id).toBe('fake-payment-id');
      expect(result.amount).toBe(10);
    });
    it('should throw when creating payment fails', async () => {
      vi.spyOn(paymentRepositoryFake, 'createPayment').mockRejectedValueOnce(
        new InternalServerErrorException('Error to create payment'),
      );
      const promise = service.createPayment(payment);
      await expect(promise).rejects.toThrow(InternalServerErrorException);
      await expect(promise).rejects.toThrow('Error to create payment');
    });
  });
  describe('findById', () => {
    it('should find payment', async () => {
      expect((await service.findById('payment-id')).id).toBe('payment-id');
    });
    it('should throw when payment does not exist', async () => {
      vi.spyOn(paymentRepositoryFake, 'findById').mockResolvedValueOnce(null);
      await expect(service.findById('missing')).rejects.toThrow(
        NotFoundException,
      );
    });
    it('should throw when finding payment fails', async () => {
      vi.spyOn(paymentRepositoryFake, 'findById').mockRejectedValueOnce(
        new InternalServerErrorException(),
      );
      await expect(service.findById('id')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
  describe('updatePaymentStatus', () => {
    it('should update payment status', async () => {
      await expect(
        service.updatePaymentStatus('id', PaymentStatus.APPROVED),
      ).resolves.toBeUndefined();
    });
    it('should preserve conflict errors', async () => {
      vi.spyOn(
        paymentRepositoryFake,
        'updatePaymentStatus',
      ).mockRejectedValueOnce(new ConflictException());
      await expect(
        service.updatePaymentStatus('id', PaymentStatus.APPROVED),
      ).rejects.toThrow(ConflictException);
    });
    it('should wrap unexpected errors', async () => {
      vi.spyOn(
        paymentRepositoryFake,
        'updatePaymentStatus',
      ).mockRejectedValueOnce(new InternalServerErrorException());

      await expect(
        service.updatePaymentStatus('id', PaymentStatus.APPROVED),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });
  describe('updatePayment', () => {
    const payload: Partial<PaymentEntity> = { externalId: 'external-id' };
    it('should update payment', async () => {
      await expect(
        service.updatePayment('id', payload),
      ).resolves.toBeUndefined();
    });
    it('should preserve not found errors', async () => {
      vi.spyOn(paymentRepositoryFake, 'updatePayment').mockRejectedValueOnce(
        new NotFoundException(),
      );
      await expect(service.updatePayment('id', payload)).rejects.toThrow(
        NotFoundException,
      );
    });
    it('should wrap unexpected errors', async () => {
      vi.spyOn(paymentRepositoryFake, 'updatePayment').mockRejectedValueOnce(
        new InternalServerErrorException(),
      );
      await expect(service.updatePayment('id', payload)).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});
