import { IsOptional, IsNumberString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ListRequestDto {
  @ApiProperty({ description: '페이지번호', required: false })
  @IsNumberString()
  @IsOptional()
  readonly page: number;

  @ApiProperty({ description: '로우갯수', required: false })
  @IsNumberString()
  @IsOptional()
  readonly limit: number;
}
