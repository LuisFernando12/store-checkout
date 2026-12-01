import {
  CreatePaymentInput,
  CreatePaymentOutput,
  PaymentGateway,
} from '../../../src/gateway/interface/payment-gateway.interface.js';

export class PaymentGatewayFake implements PaymentGateway {
  async createPayment(
    _input: CreatePaymentInput,
  ): Promise<CreatePaymentOutput> {
    return await Promise.resolve({
      externalId: 'fake-external-id',
      status: 'pending',
      pixCode: 'fake-pix-code',
    });
  }
  async approvePayment(_externalId: string): Promise<void> {
    return await Promise.resolve();
  }
  async declinePayment(_externalId: string): Promise<void> {
    return await Promise.resolve();
  }
}
