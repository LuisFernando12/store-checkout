import {
  CreatePaymentInput,
  CreatePaymentOutput,
  IPaymentGateway,
} from './interface/payment-gateway.interface.js';

export class MockGateway implements IPaymentGateway {
  async createPayment(
    _input: CreatePaymentInput,
  ): Promise<CreatePaymentOutput> {
    return await Promise.resolve({
      externalId: 'mock-external-id',
      status: 'pending',
      pixCode: 'mock-pix-code',
    });
  }
  async approvePayment(_externalId: string): Promise<void> {
    return await Promise.resolve();
  }
  async declinePayment(_externalId: string): Promise<void> {
    return await Promise.resolve();
  }
}
