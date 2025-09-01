import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class QueryUserPasswordRequestDto {
  @ApiProperty({ description: '유저 고유키 (관리자일 때만)', required: false })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  userId: number;
}
