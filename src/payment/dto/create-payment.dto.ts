export interface CreatePaymentDTO {
  orderId: string;
  gateway: 'JUNTOS_SE_FAZ' | 'PAGSMILE' | 'MOCK_GATEWAY';
  method: 'PIX';
  amount: number;
}
