import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class QueryUserWithdrawalRequestDto {
  @ApiProperty({ description: '유저 고유키', required: false })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  userId: number;
}
