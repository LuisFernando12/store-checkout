export interface CreatePaymentInput {
  amount: number;
  reference: string;
  currency: 'BRL';
  method: 'pix';
}

export interface CreatePaymentOutput {
  externalId: string;
  status: string;
  pixCode?: string;
}

export interface IPaymentGateway {
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentOutput>;
  approvePayment(externalId: string): Promise<any>;
  declinePayment(externalId: string): Promise<any>;
}
