import { HttpService } from '@nestjs/axios';
import { BadGatewayException, Injectable } from '@nestjs/common';
import {
  CreatePaymentInput,
  CreatePaymentOutput,
  IPaymentGateway,
} from './interface/payment-gateway.interface.js';
interface ICreatePaymentGatewayResponse {
  amount: number;
  currency: string;
  reference: string;
  method: string;
  id: string;
  type: string;
  status: string;
  environment: string;
  simulated: true;
  created_at: Date;
  pix_code: string;
}
@Injectable()
export class JuntosSeFazGateway implements IPaymentGateway {
  constructor(private readonly httpService: HttpService) {}

  private readonly baseUrl = process.env.JUNTOS_SE_FAZ_GATEWAY_URL;
  private readonly token = process.env.JUNTOS_SE_FAZ_GATEWAY_TOKEN;
  async createPayment(
    payload: CreatePaymentInput,
  ): Promise<CreatePaymentOutput> {
    const { data: payment } =
      await this.httpService.axiosRef.post<ICreatePaymentGatewayResponse>(
        `${this.baseUrl}/payments`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
        },
      );
    return {
      externalId: payment.id,
      status: payment.status,
      pixCode: payment.pix_code,
    };
  }
  async approvePayment(externalId: string): Promise<void> {
    const { data } = await this.httpService.axiosRef.post(
      `${this.baseUrl}/payments/${externalId}/approve`,
      {},
      {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      },
    );

    if (data.status !== 'approved') {
      throw new BadGatewayException('The gateway did not confirm approval');
    }
  }
  async declinePayment(externalId: string): Promise<void> {
    const { data } = await this.httpService.axiosRef.post(
      `${this.baseUrl}/payments/${externalId}/decline`,
      {},
      {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      },
    );

    if (data.status !== 'declined') {
      throw new BadGatewayException('The gateway did not confirm decline');
    }
  }
}
