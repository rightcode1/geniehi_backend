import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class RegionAdTargetRequestDto {
  @ApiProperty({ description: '지역명' })
  @IsString()
  region: string;

  @ApiProperty({ description: '제한 거리(km)' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(400)
  distanceKm: number;
}

export class RegionAdRequestDto {
  @ApiProperty({ description: '할인 ID' })
  @Type(() => Number)
  @IsInt()
  discountId: number;

  @ApiProperty({
    description: '광고 타겟 지역 목록',
    type: [RegionAdTargetRequestDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => RegionAdTargetRequestDto)
  targets: RegionAdTargetRequestDto[];
}
