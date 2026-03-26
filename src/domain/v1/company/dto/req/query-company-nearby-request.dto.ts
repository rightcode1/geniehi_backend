import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class QueryCompanyNearbyRequestDto {
  @ApiProperty({ description: '위도' })
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly latitude: number;

  @ApiProperty({ description: '경도' })
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly longitude: number;

  @ApiProperty({ description: '반경(km)', required: false, default: 10 })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly radiusKm?: number;

  @ApiProperty({ description: '최대 조회 개수', required: false, default: 100 })
  @IsOptional()
  @IsNumber()
  @Transform((params) => Number(params.value))
  readonly limit?: number;

  @ApiProperty({ description: '업체명/설명/주소 검색', required: false })
  @IsOptional()
  @IsString()
  readonly search?: string;

  @ApiProperty({ description: '카테고리', required: false })
  @IsOptional()
  @IsString()
  readonly category?: string;
}
