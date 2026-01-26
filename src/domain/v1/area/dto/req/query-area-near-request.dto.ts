import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class QueryAreaNearRequestDto {
  @ApiProperty({ description: '위도' })
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly latitude: number;

  @ApiProperty({ description: '경도' })
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly longitude: number;

  @ApiProperty({ description: '조회 개수', required: false })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly limit?: number;
}
