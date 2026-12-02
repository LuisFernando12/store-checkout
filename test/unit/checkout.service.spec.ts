import {
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CheckoutService } from '../../src/checkout/chekout.service.js';
import { CheckoutDTO } from '../../src/checkout/dto/checkout.dto.js';
import { OrderStatus } from '../../src/order/db/order.entity.js';
import { IOrderService } from '../../src/order/order.service.js';
import {
  PaymentEntity,
  PaymentStatus,
} from '../../src/payment/db/payment.entity.js';
import { IPaymentService } from '../../src/payment/payment.service.js';
import { IProductService } from '../../src/product/product.service.js';
import { OrderServiceFake } from './mock/order-service.fake.js';
import { PaymentGatewayFake } from './mock/payment-gateway.fake.js';
import { PaymentServiceFake } from './mock/payment-service.fake.js';
import { ProductServiceFake } from './mock/product-service.fake.js';
import { UserServiceFake } from './mock/user-service.fake.js';

describe('CheckoutService', () => {
  let service: CheckoutService;
  let productService: IProductService;
  let orderService: IOrderService;
  let paymentService: IPaymentService;
  let paymentGateway: PaymentGatewayFake;
  let userService: UserServiceFake;

  const checkout: CheckoutDTO = { productId: 'product-id', quantityProduct: 2 };
  const payment = {
    id: 'fake-id',
    order: {
      id: 'fake-order-id',
      user: { email: 'fake-email' },
    },
    externalId: null,
    paymentStatus: PaymentStatus.PENDING,
  } as unknown as PaymentEntity;

  beforeEach(() => {
    productService = new ProductServiceFake();
    orderService = new OrderServiceFake();
    paymentService = new PaymentServiceFake();
    paymentGateway = new PaymentGatewayFake();
    userService = new UserServiceFake();
    vi.spyOn(paymentService, 'createPayment').mockResolvedValue(payment);
    vi.spyOn(paymentService, 'findById').mockResolvedValue(payment);
    service = new CheckoutService(
      productService,
      orderService,
      paymentService,
      paymentGateway,
      userService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCheckout', () => {
    it('should create an order and payment for the calculated total', async () => {
      const createOrder = vi.spyOn(orderService, 'createOrder');
      const createPayment = vi.spyOn(paymentService, 'createPayment');
      const createGatewayPayment = vi.spyOn(paymentGateway, 'createPayment');
      const updatePayment = vi.spyOn(paymentService, 'updatePayment');

      const result = await service.createCheckout(
        checkout,
        'buyer@example.com',
      );

      expect(createOrder).toHaveBeenCalledWith(
        { ...checkout, amount: 24 },
        'buyer@example.com',
      );
      expect(createPayment).toHaveBeenCalledWith({
        orderId: 'fake-order-id',
        gateway: 'JUNTOS_SE_FAZ',
        method: 'PIX',
        amount: 24,
      });
      expect(createGatewayPayment).toHaveBeenCalledWith({
        amount: 24,
        reference: 'fake-order-id',
        currency: 'BRL',
        method: 'pix',
      });
      expect(updatePayment).toHaveBeenCalledWith(payment.id, {
        pixCode: 'fake-pix-code',
        externalId: 'fake-external-id',
      });
      expect(result).toEqual({
        order: expect.objectContaining({ id: 'fake-order-id' }),
        payment: {
          ...payment,
          pixCode: 'fake-pix-code',
          externalId: 'fake-external-id',
        },
      });
    });

    it('should throw when the gateway payment creation fails', async () => {
      vi.spyOn(paymentGateway, 'createPayment').mockRejectedValueOnce(
        new Error(),
      );
      await expect(
        service.createCheckout(checkout, 'buyer@example.com'),
      ).rejects.toThrow(InternalServerErrorException);
    });

    it('should throw when updating payment details fails', async () => {
      vi.spyOn(paymentService, 'updatePayment').mockRejectedValueOnce(
        new Error(),
      );
      await expect(
        service.createCheckout(checkout, 'buyer@example.com'),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('simulateApproval', () => {
    it('should update payment and order after gateway confirmation', async () => {
      const updatePaymentStatus = vi.spyOn(
        paymentService,
        'updatePaymentStatus',
      );
      const updateOrder = vi.spyOn(orderService, 'updateOrder');
      const approvePayment = vi.spyOn(paymentGateway, 'approvePayment');

      await expect(
        service.simulateApproval(payment.id, 'user-id'),
      ).resolves.toHaveProperty('message', 'Payment approved successfully');

      expect(approvePayment).toHaveBeenCalledWith(payment.externalId);
      expect(updatePaymentStatus).toHaveBeenCalledWith(
        payment.id,
        PaymentStatus.APPROVED,
      );
      expect(updateOrder).toHaveBeenCalledWith(
        OrderStatus.PAID,
        payment.order.id,
      );
    });

    it('should throw when payment does not exist', async () => {
      vi.spyOn(paymentService, 'findById').mockResolvedValueOnce(
        null as unknown as PaymentEntity,
      );
      await expect(
        service.simulateApproval(payment.id, 'user-id'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject a payment that is not pending', async () => {
      vi.spyOn(paymentService, 'findById').mockResolvedValueOnce({
        ...payment,
        paymentStatus: PaymentStatus.APPROVED,
      });
      await expect(
        service.simulateApproval(payment.id, 'user-id'),
      ).rejects.toThrow(ConflictException);
    });

    it('should forbidden approval when the user does not own the payment', async () => {
      vi.spyOn(userService, 'findById').mockResolvedValueOnce({
        email: 'another-user@example.com',
      } as never);
      const promise = service.simulateApproval(payment.id, 'user-id');
      await expect(promise).rejects.toThrow(ForbiddenException);
      await expect(promise).rejects.toThrow(
        'User is not authorized to approve this payment',
      );
    });
  });

  describe('simulateDecline', () => {
    it('should update payment after gateway confirmation', async () => {
      const updatePaymentStatus = vi.spyOn(
        paymentService,
        'updatePaymentStatus',
      );
      const updateOrder = vi.spyOn(orderService, 'updateOrder');
      const declinePayment = vi.spyOn(paymentGateway, 'declinePayment');

      await expect(
        service.simulateDecline(payment.id, 'user-id'),
      ).resolves.toHaveProperty('message', 'Payment declined successfully');

      expect(declinePayment).toHaveBeenCalledWith(payment.externalId);
      expect(updatePaymentStatus).toHaveBeenCalledWith(
        payment.id,
        PaymentStatus.REJECTED,
      );
      expect(updateOrder).not.toHaveBeenCalled();
    });

    it('should throw when payment does not exist', async () => {
      vi.spyOn(paymentService, 'findById').mockResolvedValueOnce(
        null as unknown as PaymentEntity,
      );
      await expect(
        service.simulateDecline(payment.id, 'user-id'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject a payment that is not pending', async () => {
      vi.spyOn(paymentService, 'findById').mockResolvedValueOnce({
        ...payment,
        paymentStatus: PaymentStatus.APPROVED,
      });
      await expect(
        service.simulateDecline(payment.id, 'user-id'),
      ).rejects.toThrow(ConflictException);
    });

    it('should forbidden decline when the user does not own the payment', async () => {
      vi.spyOn(userService, 'findById').mockResolvedValueOnce({
        email: 'another-user@example.com',
      } as never);

      const promise = service.simulateDecline(payment.id, 'user-id');
      await expect(promise).rejects.toThrow(ForbiddenException);
      await expect(promise).rejects.toThrow(
        'User is not authorized to decline this payment',
      );
    });
  });
});
