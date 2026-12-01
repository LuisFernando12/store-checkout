import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsNumber, IsString, IsUUID } from 'class-validator';

export class ResponseProductDTO {
  @IsUUID()
  @ApiProperty()
  id: string;
  @IsString()
  @ApiProperty()
  name: string;
  @IsString()
  @ApiProperty()
  description: string;
  @IsNumber()
  @ApiProperty()
  price: number;
  @IsDate()
  @ApiProperty()
  createdAt: Date;
  @IsDate()
  @ApiProperty()
  updatedAt: Date;
}
