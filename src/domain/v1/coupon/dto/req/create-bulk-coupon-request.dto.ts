import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsString,
} from 'class-validator';

import { COUPON_TYPES, CouponType } from './create-coupon-request.dto';

export class CreateBulkCouponRequestDto {
  @ApiProperty({
    description: '쿠폰을 발급할 업체 고유키 목록',
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @Type(() => Number)
  @IsInt({ each: true })
  companyIds: number[];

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
}
