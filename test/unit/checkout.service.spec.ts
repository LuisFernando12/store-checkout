import {
  ConflictException,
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

describe('CheckoutService', () => {
  let service: CheckoutService;
  let productService: IProductService;
  let orderService: IOrderService;
  let paymentService: IPaymentService;
  let paymentGateway: PaymentGatewayFake;

  const checkout: CheckoutDTO = { productId: 'product-id', quantityProduct: 2 };
  const payment = {
    id: 'fake-id',
    order: { id: 'fake-order-id' },
    externalId: null,
    paymentStatus: PaymentStatus.PENDING,
  } as unknown as PaymentEntity;

  beforeEach(() => {
    productService = new ProductServiceFake();
    orderService = new OrderServiceFake();
    paymentService = new PaymentServiceFake();
    paymentGateway = new PaymentGatewayFake();
    vi.spyOn(paymentService, 'createPayment').mockResolvedValue(payment);
    vi.spyOn(paymentService, 'findById').mockResolvedValue(payment);
    service = new CheckoutService(
      productService,
      orderService,
      paymentService,
      paymentGateway,
      {} as never,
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

  describe.each([
    ['simulateApproval', PaymentStatus.APPROVED, OrderStatus.PAID],
    ['simulateDecline', PaymentStatus.REJECTED, OrderStatus.PAID],
  ] as const)('%s', (method, expectedPaymentStatus, expectedOrderStatus) => {
    const simulate = (id: string) =>
      method === 'simulateApproval'
        ? service.simulateApproval(id)
        : service.simulateDecline(id);

    it('should update payment and order after gateway confirmation', async () => {
      const updatePaymentStatus = vi.spyOn(
        paymentService,
        'updatePaymentStatus',
      );
      const updateOrder = vi.spyOn(orderService, 'updateOrder');
      const approvePayment = vi.spyOn(paymentGateway, 'approvePayment');
      const declinePayment = vi.spyOn(paymentGateway, 'declinePayment');

      await expect(simulate(payment.id)).resolves.toBeUndefined();

      if (method === 'simulateApproval') {
        expect(approvePayment).toHaveBeenCalledWith(payment.externalId);
      } else {
        expect(declinePayment).toHaveBeenCalledWith(payment.externalId);
      }
      expect(updatePaymentStatus).toHaveBeenCalledWith(
        payment.id,
        expectedPaymentStatus,
      );
      expect(updateOrder).toHaveBeenCalledWith(
        expectedOrderStatus,
        payment.order.id,
      );
    });

    it('should throw when payment does not exist', async () => {
      vi.spyOn(paymentService, 'findById').mockResolvedValueOnce(
        null as unknown as PaymentEntity,
      );
      await expect(simulate(payment.id)).rejects.toThrow(NotFoundException);
    });

    it('should reject a payment that is not pending', async () => {
      vi.spyOn(paymentService, 'findById').mockResolvedValueOnce({
        ...payment,
        paymentStatus: PaymentStatus.APPROVED,
      });
      await expect(simulate(payment.id)).rejects.toThrow(ConflictException);
    });
  });
});
