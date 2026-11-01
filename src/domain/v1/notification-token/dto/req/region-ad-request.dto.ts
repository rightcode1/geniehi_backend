import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsLatitude,
  IsLongitude,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export class RegionAdRequestDto {
  @ApiProperty({ description: '할인 ID' })
  @Type(() => Number)
  @IsInt()
  discountId: number;

  @ApiProperty({
    description:
      '사용할 쿠폰 ID (couponId 또는 organizationCouponId 중 하나는 필수)',
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  couponId?: number;

  @ApiProperty({
    description: '사용할 단체 쿠폰 ID (couponId 와 함께 쓸 수 없음)',
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  organizationCouponId?: number;

  @ApiProperty({
    description:
      "광고 방식 (발송은 'radius' 만 가능, 'dong' 은 미리보기 하위 호환용)",
    enum: ['radius', 'dong'],
  })
  @IsString()
  @IsIn(['radius', 'dong'])
  adType: 'radius' | 'dong';

  @ApiProperty({
    description: '반경 광고 중심 위도',
    required: false,
  })
  @ValidateIf((o: RegionAdRequestDto) => o.adType === 'radius')
  @Type(() => Number)
  @IsLatitude()
  centerLatitude?: number;

  @ApiProperty({
    description: '반경 광고 중심 경도',
    required: false,
  })
  @ValidateIf((o: RegionAdRequestDto) => o.adType === 'radius')
  @Type(() => Number)
  @IsLongitude()
  centerLongitude?: number;

  @ApiProperty({
    description: '반경 광고 거리(km)',
    required: false,
  })
  @ValidateIf(
    (o: RegionAdRequestDto) => o.adType === 'radius' && !o.isNationwide,
  )
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(400)
  distanceKm?: number;

  @ApiProperty({
    description: '전국 광고 여부',
    required: false,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isNationwide?: boolean;

  @ApiProperty({
    description: '동네 기반 광고 대상 지역 목록',
    type: [String],
    required: false,
  })
  @ValidateIf((o: RegionAdRequestDto) => o.adType === 'dong')
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  regions?: string[];

  @ApiProperty({
    description: '하위 호환용 기존 타겟 목록',
    required: false,
    deprecated: true,
  })
  @IsOptional()
  targets?: Array<{ region?: string; distanceKm?: number }>;

  @ApiProperty({
    description: '하위 호환용 기존 반경 광고 중심 지역명',
    required: false,
    deprecated: true,
  })
  @IsOptional()
  centerRegion?: string;
}
