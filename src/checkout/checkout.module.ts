import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { GatewayModule } from '../gateway/gateway.module.js';
import { OrderModule } from '../order/order.module.js';
import { PaymentModule } from '../payment/payment.module.js';
import { ProductModule } from '../product/product.module.js';
import { CheckoutController } from './checkout.controller.js';
import { CheckoutService } from './chekout.service.js';

@Module({
  imports: [
    AuthModule,
    OrderModule,
    PaymentModule,
    ProductModule,
    GatewayModule,
    HttpModule.register({
      timeout: 5000,
    }),
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService],
})
export class CheckoutModule {}
