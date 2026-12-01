import { IsNumber, IsString } from 'class-validator';

export class CreateOrderDTO {
  @IsString()
  productId: string;
  @IsNumber()
  quantityProduct: number;
  @IsNumber()
  amount: number;
}
