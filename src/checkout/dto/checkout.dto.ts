import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsUUID, Min } from 'class-validator';

export class CheckoutDTO {
  @IsString()
  @IsUUID()
  @ApiProperty()
  productId: string;
  @IsInt()
  @Min(1)
  @ApiProperty()
  quantityProduct: number;
}
