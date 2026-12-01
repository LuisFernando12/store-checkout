import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString } from 'class-validator';

export class ResponseLoginDTO {
  @IsString()
  @ApiProperty()
  accessToken: string;
  @IsDateString()
  @ApiProperty()
  expiresAt: string;
}
