import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePaymentDTO } from '../dto/create-payment.dto.js';
import { PaymentEntity, PaymentStatus } from './payment.entity.js';

export interface IPaymentRepository {
  createPayment(payment: CreatePaymentDTO): Promise<PaymentEntity>;
  findById(id: string): Promise<PaymentEntity | null>;
  updatePaymentStatus(id: string, paymentStatus: PaymentStatus): Promise<void>;
  updatePayment(id: string, payload: Partial<PaymentEntity>): Promise<void>;
}
export class PaymentRepository implements IPaymentRepository {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly repository: Repository<PaymentEntity>,
  ) {}

  async createPayment(payment: CreatePaymentDTO): Promise<PaymentEntity> {
    return await this.repository.save({
      order: { id: payment.orderId },
      gateway: payment.gateway,
      method: payment.method,
      amount: payment.amount,
    });
  }
  async findById(id: string): Promise<PaymentEntity | null> {
    return await this.repository.findOne({
      where: { id: id },
      relations: {
        order: {
          user: true,
        },
      },
    });
  }
  async updatePaymentStatus(
    id: string,
    paymentStatus: PaymentStatus,
  ): Promise<void> {
    const updatePaymentDB = await this.repository.update(
      { id, paymentStatus: PaymentStatus.PENDING },
      {
        paymentStatus: paymentStatus,
      },
    );
    if (updatePaymentDB.affected === 0) {
      throw new ConflictException('Payment is no longer pending');
    }
  }
  async updatePayment(
    id: string,
    payload: Partial<PaymentEntity>,
  ): Promise<void> {
    const paymentDB = await this.repository.findOne({ where: { id: id } });
    if (!paymentDB) {
      throw new NotFoundException('Payment not found');
    }
    const updatePaymentDB = await this.repository.update(id, {
      ...payload,
    });
    if (updatePaymentDB.affected === 0) {
      throw new InternalServerErrorException(
        'Error to update, check payload and try again',
      );
    }
  }
}
