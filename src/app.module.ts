import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { CheckoutModule } from './checkout/checkout.module.js';
import { GatewayModule } from './gateway/gateway.module.js';
import { OrderEntity } from './order/db/order.entity.js';
import { OrderModule } from './order/order.module.js';
import { PaymentEntity } from './payment/db/payment.entity.js';
import { ProductEntity } from './product/db/product.entity.js';
import { ProductModule } from './product/product.module.js';
import { UserEntity } from './user/db/user.entity.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT!) || 5432,
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'checkout',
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
