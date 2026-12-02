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
      pixCode:
        '00020126580014BR.GOV.BCB.PIX0136mock-checkout@exemplo.com5204000053039865406152.005802BR5912LOJA DEMO6009SAO PAULO62070503***63041D3D',
    });
  }
  async approvePayment(_externalId: string): Promise<void> {
    return await Promise.resolve();
  }
  async declinePayment(_externalId: string): Promise<void> {
    return await Promise.resolve();
  }
}
