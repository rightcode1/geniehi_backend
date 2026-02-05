import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class RegionAdRequestDto {
  @ApiProperty({ description: '할인 ID' })
  @Type(() => Number)
  @IsInt()
  discountId: number;

  @ApiProperty({ description: '지역 목록', type: [String] })
  @IsArray()
  @IsString({ each: true })
  regions: string[];

  @ApiProperty({ description: '제한 거리(km)', required: false })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(400)
  @IsOptional()
  distanceKm?: number;
}
