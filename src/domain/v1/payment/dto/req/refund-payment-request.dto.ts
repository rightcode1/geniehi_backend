import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RefundPaymentRequestDto {
  @ApiProperty({ description: '환불 사유' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  reason: string;
}
