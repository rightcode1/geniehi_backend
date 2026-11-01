import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

import { SubscriptionPlatformEnum } from '../../../subscription/enum/subscription-platform.enum';

/**
 * 인앱 상품 id → 반경 쿠폰. 스토어(Play Console / App Store Connect)에 같은 id 로 등록돼 있어야 한다.
 * 가격은 km 당 3,000원.
 */
export const COUPON_PRODUCTS = {
  alarm_10: { distanceKm: 1, price: 3000 },
  alarm_20: { distanceKm: 2, price: 6000 },
  alarm_30: { distanceKm: 3, price: 9000 },
  alarm_40: { distanceKm: 4, price: 12000 },
  alarm_50: { distanceKm: 5, price: 15000 },
  alarm_60: { distanceKm: 6, price: 18000 },
} as const;

export type CouponProductId = keyof typeof COUPON_PRODUCTS;

export function isCouponProductId(id: string): id is CouponProductId {
  return Object.keys(COUPON_PRODUCTS).includes(id);
}

/** 구매한 쿠폰의 유효기간 (개월) */
export const PURCHASED_COUPON_VALID_MONTHS = 12;

export class PurchaseCouponRequestDto {
  @ApiProperty({ description: '결제 플랫폼', enum: SubscriptionPlatformEnum })
  @IsEnum(SubscriptionPlatformEnum)
  platform: SubscriptionPlatformEnum;

  @ApiProperty({
    description: '[IOS] 거래 id (PurchaseDetails.purchaseID)',
    required: false,
  })
  @ValidateIf(
    (dto: PurchaseCouponRequestDto) =>
      dto.platform === SubscriptionPlatformEnum.IOS,
  )
  @IsString()
  @IsNotEmpty()
  transactionId?: string;

  @ApiProperty({
    description:
      '[ANDROID] 구매 토큰 (PurchaseDetails.verificationData.serverVerificationData)',
    required: false,
  })
  @ValidateIf(
    (dto: PurchaseCouponRequestDto) =>
      dto.platform === SubscriptionPlatformEnum.ANDROID,
  )
  @IsString()
  @IsNotEmpty()
  purchaseToken?: string;

  @ApiProperty({
    description: '[ANDROID] 인앱 상품 id (구글 구매 조회에 필요)',
    enum: Object.keys(COUPON_PRODUCTS),
    required: false,
  })
  @ValidateIf(
    (dto: PurchaseCouponRequestDto) =>
      dto.platform === SubscriptionPlatformEnum.ANDROID,
  )
  @IsString()
  @IsIn(Object.keys(COUPON_PRODUCTS))
  productId?: CouponProductId;

  @ApiProperty({
    description: '쿠폰을 받을 업체 id. 생략하면 내 첫 번째 업체',
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  companyId?: number;
}
