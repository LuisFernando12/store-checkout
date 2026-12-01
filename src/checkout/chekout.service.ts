import { HttpService } from '@nestjs/axios';
import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { type PaymentGateway } from '../gateway/interface/payment-gateway.interface.js';
import { JuntosSeFazGateway } from '../gateway/justos-se-faz.gateway.js';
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

export interface ICheckoutService {
  createCheckout(
    { productId, quantityProduct }: CheckoutDTO,
    userEmail: string,
  ): Promise<any>;
  simulateApproval(paymentId: string, userId: string): Promise<void>;
  simulateDecline(paymentId: string, userId: string): Promise<void>;
}

@Injectable()
export class CheckoutService implements ICheckoutService {
  constructor(
    @Inject(ProductService) private readonly productService: IProductService,
    @Inject(OrderService) private readonly orderService: IOrderService,
    @Inject(PaymentService) private readonly paymentService: IPaymentService,
    @Inject(JuntosSeFazGateway) private readonly paymentGateway: PaymentGateway,
    @Inject(UserService) private readonly userService: IUserService,
    private readonly httpService: HttpService,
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
      gateway: 'JUNTOS_SE_FAZ',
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
  async simulateApproval(paymentId: string, userId: string) {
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

    return;
  }
  async simulateDecline(paymentId: string, userId: string) {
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

    return;
  }
}
