import { OrderStatus } from '../db/order.entity.js';

export class ResponseOrderDTO {
  id: string;
  orderStatus: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}
