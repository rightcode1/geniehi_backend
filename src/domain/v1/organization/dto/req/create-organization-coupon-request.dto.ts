import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
} from 'class-validator';
import {
  COUPON_TYPES,
  CouponType,
} from '../../../coupon/dto/req/create-coupon-request.dto';
import { OrganizationCoupon } from '../../entities/organization-coupon.entity';

/** 날짜만 넘어오면 한국 시간 기준 하루의 시작/끝으로 맞춘다. (마감일 당일까지 사용 가능) */
const toKstDate = (value: string, endOfDay: boolean) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00'}+09:00`)
    : new Date(value);

export class CreateOrganizationCouponRequestDto {
  @ApiProperty({ description: '쿠폰명' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: '쿠폰 종류', enum: COUPON_TYPES })
  @IsString()
  @IsIn(COUPON_TYPES)
  type: CouponType;

  @ApiProperty({ description: '인당 사용 개수', minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perUserLimit: number;

  @ApiProperty({ description: '시작일 (YYYY-MM-DD)' })
  @IsDateString()
  startAt: string;

  @ApiProperty({ description: '마감일 (YYYY-MM-DD, 당일까지 사용 가능)' })
  @IsDateString()
  endAt: string;

  toEntity(organizationId: number) {
    const entity = new OrganizationCoupon();
    const isNationwide = this.type === '전국';
    entity.organizationId = organizationId;
    entity.name = this.name.trim();
    entity.type = this.type;
    entity.distanceKm = isNationwide
      ? null
      : Number(this.type.replace('km', ''));
    entity.isNationwide = isNationwide;
    entity.perUserLimit = this.perUserLimit;
    entity.startAt = toKstDate(this.startAt, false);
    entity.endAt = toKstDate(this.endAt, true);
    return entity;
  }
}
