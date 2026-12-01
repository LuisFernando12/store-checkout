import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentEntity } from './db/payment.entity.js';
import { PaymentRepository } from './db/payment.repository.js';
import { PaymentService } from './payment.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentEntity])],
  providers: [PaymentRepository, PaymentService],
  exports: [PaymentService, PaymentRepository],
})
export class PaymentModule {}
