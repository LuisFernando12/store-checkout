import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { CheckoutModule } from './checkout/checkout.module.js';
import { OrderEntity } from './order/db/order.entity.js';
import { OrderModule } from './order/order.module.js';
import { PaymentEntity } from './payment/db/payment.entity.js';
import { ProductEntity } from './product/db/product.entity.js';
import { ProductModule } from './product/product.module.js';
import { UserEntity } from './user/db/user.entity.js';
import { UserModule } from './user/user.module.js';
import { GatewayModule } from './gateway/gateway.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'checkout',
      entities: [ProductEntity, OrderEntity, UserEntity, PaymentEntity],
      synchronize: true,
    }),
    ProductModule,
    OrderModule,
    UserModule,
    AuthModule,
    CheckoutModule,
    GatewayModule,
  ],
})
export class AppModule {}
