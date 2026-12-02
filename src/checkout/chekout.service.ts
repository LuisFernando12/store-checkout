import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { type IPaymentGateway } from '../gateway/interface/payment-gateway.interface.js';
import { JuntosSeFazGateway } from '../gateway/justos-se-faz.gateway.js';
import { MockGateway } from '../gateway/mock.gatway.js';
import { OrderStatus } from '../order/db/order.entity.js';
import { type IOrderService, OrderService } from '../order/order.service.js';
import { PaymentStatus } from '../payment/db/payment.entity.js';
import {
  type IPaymentService,
  PaymentService,
} from '../payment/payment.service.js';
import {
  type IProductService,
  ProductService,
} from '../product/product.service.js';
import { type IUserService, UserService } from '../user/user.service.js';
import { CheckoutDTO } from './dto/checkout.dto.js';

export interface ISimulatePaymentResponse {
  message: string;
  orderId: string;
  paymentId: string;
}
export interface ICheckoutService {
  createCheckout(
    { productId, quantityProduct }: CheckoutDTO,
    userEmail: string,
  ): Promise<any>;
  simulateApproval(
    paymentId: string,
    userId: string,
  ): Promise<ISimulatePaymentResponse>;
  simulateDecline(
    paymentId: string,
    userId: string,
  ): Promise<ISimulatePaymentResponse>;
}

@Injectable()
export class CheckoutService implements ICheckoutService {
  constructor(
    @Inject(ProductService) private readonly productService: IProductService,
    @Inject(OrderService) private readonly orderService: IOrderService,
    @Inject(PaymentService) private readonly paymentService: IPaymentService,
    @Inject(
      process.env.MOCK_GATEWAY === 'true' ? MockGateway : JuntosSeFazGateway,
    )
    private readonly paymentGateway: IPaymentGateway,
    @Inject(UserService) private readonly userService: IUserService,
  ) {}
  async createCheckout(
    { productId, quantityProduct }: CheckoutDTO,
    userEmail: string,
  ): Promise<any> {
    const productDB = await this.productService.findProductById(productId);
    const amount = productDB.price * quantityProduct;

    const orderDB = await this.orderService.createOrder(
      {
        productId,
        quantityProduct,
        amount: amount,
      },
      userEmail,
    );

    const paymentDB = await this.paymentService.createPayment({
      orderId: orderDB.id,
      gateway:
        process.env.MOCK_GATEWAY === 'true' ? 'MOCK_GATEWAY' : 'JUNTOS_SE_FAZ',
      method: 'PIX',
      amount: amount,
    });
    try {
      const paymentGateway = await this.paymentGateway.createPayment({
        amount: amount,
        reference: orderDB.id,
        currency: 'BRL',
        method: 'pix',
      });
      await this.paymentService.updatePayment(paymentDB.id, {
        pixCode: paymentGateway.pixCode,
        externalId: paymentGateway.externalId,
      });
      return {
        order: orderDB,
        payment: {
          ...paymentDB,
          pixCode: paymentGateway.pixCode,
          externalId: paymentGateway.externalId,
        },
      };
    } catch {
      throw new InternalServerErrorException('Erro to create checkout');
    }
  }
  async simulateApproval(
    paymentId: string,
    userId: string,
  ): Promise<ISimulatePaymentResponse> {
    const paymentDB = await this.paymentService.findById(paymentId);

    if (!paymentDB) {
      throw new NotFoundException('Payment not found');
    }

    if (paymentDB.paymentStatus !== PaymentStatus.PENDING) {
      throw new ConflictException('This payment is not pending');
    }
    const userDB = await this.userService.findById(userId);
    if (userDB.email !== paymentDB.order.user.email) {
      throw new ForbiddenException(
        'User is not authorized to approve this payment',
      );
    }
    await this.paymentGateway.approvePayment(paymentDB.externalId);

    await this.paymentService.updatePaymentStatus(
      paymentDB.id,
      PaymentStatus.APPROVED,
    );

    await this.orderService.updateOrder(OrderStatus.PAID, paymentDB.order.id);

    return {
      message: 'Payment approved successfully',
      orderId: paymentDB.order.id,
      paymentId: paymentDB.id,
    };
  }
  async simulateDecline(
    paymentId: string,
    userId: string,
  ): Promise<ISimulatePaymentResponse> {
    const paymentDB = await this.paymentService.findById(paymentId);

    if (!paymentDB) {
      throw new NotFoundException('Payment not found');
    }

    if (paymentDB.paymentStatus !== PaymentStatus.PENDING) {
      throw new ConflictException('This payment is not pending');
    }
    const userDB = await this.userService.findById(userId);

    if (userDB.email !== paymentDB.order.user.email) {
      throw new ForbiddenException(
        'User is not authorized to decline this payment',
      );
    }

    await this.paymentGateway.declinePayment(paymentDB.externalId);

    await this.paymentService.updatePaymentStatus(
      paymentDB.id,
      PaymentStatus.REJECTED,
    );

    return {
      message: 'Payment declined successfully',
      orderId: paymentDB.order.id,
      paymentId: paymentDB.id,
    };
  }
}
