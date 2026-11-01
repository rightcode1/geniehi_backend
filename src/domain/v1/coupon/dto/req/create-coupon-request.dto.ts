import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsString } from 'class-validator';

import { Coupon } from '../../entities/coupon.entity';

export const COUPON_TYPES = [
  '1km',
  '2km',
  '3km',
  '4km',
  '5km',
  '6km',
  '7km',
  '8km',
  '9km',
  '10km',
  '30km',
  '50km',
  '100km',
  '전국',
] as const;

export type CouponType = (typeof COUPON_TYPES)[number];

export class CreateCouponRequestDto {
  @ApiProperty({ description: '업체 고유키' })
  @Type(() => Number)
  @IsInt()
  companyId: number;

  @ApiProperty({ description: '쿠폰명' })
  @IsString()
  name: string;

  @ApiProperty({ description: '쿠폰 종류', enum: COUPON_TYPES })
  @IsString()
  @IsIn(COUPON_TYPES)
  type: CouponType;

  @ApiProperty({ description: '시작일' })
  @IsDateString()
  startAt: string;

  @ApiProperty({ description: '마감일' })
  @IsDateString()
  endAt: string;

  toEntity() {
    const entity = new Coupon();
    const isNationwide = this.type === '전국';
    entity.companyId = this.companyId;
    entity.name = this.name;
    entity.type = this.type;
    entity.distanceKm = isNationwide
      ? null
      : Number(this.type.replace('km', ''));
    entity.isNationwide = isNationwide;
    entity.startAt = new Date(this.startAt);
    entity.endAt = new Date(this.endAt);
    return entity;
  }
}
