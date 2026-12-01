import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PaymentEntity, PaymentStatus } from './db/payment.entity.js';
import {
  type IPaymentRepository,
  PaymentRepository,
} from './db/payment.repository.js';
export interface CreatePaymentDTO {
  orderId: string;
  gateway: 'JUNTOS_SE_FAZ' | 'PAGSMILE';
  method: 'PIX';
  amount: number;
}
export interface IPaymentService {
  createPayment(payment: CreatePaymentDTO): Promise<PaymentEntity>;
  findById(id: string): Promise<PaymentEntity>;
  updatePaymentStatus(id: string, paymentStatus: PaymentStatus): Promise<void>;
  updatePayment(id: string, payload: Partial<PaymentEntity>): Promise<void>;
}
@Injectable()
export class PaymentService implements IPaymentService {
  constructor(
    @Inject(PaymentRepository)
    private readonly paymentRepository: IPaymentRepository,
  ) {}
  async createPayment(payment: CreatePaymentDTO): Promise<PaymentEntity> {
    try {
      return await this.paymentRepository.createPayment(payment);
    } catch {
      throw new InternalServerErrorException('Error to create payment');
    }
  }
  async findById(id: string): Promise<PaymentEntity> {
    try {
      const paymentDB = await this.paymentRepository.findById(id);
      if (!paymentDB) throw new NotFoundException('Payment not found');
      return paymentDB;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error to feathing payment');
    }
  }
  async updatePaymentStatus(
    id: string,
    paymentStatus: PaymentStatus,
  ): Promise<void> {
    try {
      return await this.paymentRepository.updatePaymentStatus(
        id,
        paymentStatus,
      );
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException('Error to update paymentStatus');
    }
  }
  async updatePayment(
    id: string,
    payload: Partial<PaymentEntity>,
  ): Promise<void> {
    try {
      return await this.paymentRepository.updatePayment(id, payload);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Error to update payment');
    }
  }
}
