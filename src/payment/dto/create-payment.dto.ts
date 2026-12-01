export interface CreatePaymentDTO {
  orderId: string;
  gateway: 'JUNTOS_SE_FAZ' | 'PAGSMILE';
  method: 'PIX';
  amount: number;
}
