import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, ValidateIf } from 'class-validator';
import { SubscriptionPlatformEnum } from '../../enum/subscription-platform.enum';

export class VerifySubscriptionRequestDto {
  @ApiProperty({
    description: `결제 플랫폼 (${Object.keys(SubscriptionPlatformEnum) as any})`,
    enum: SubscriptionPlatformEnum,
  })
  @IsEnum(SubscriptionPlatformEnum)
  readonly platform: SubscriptionPlatformEnum;

  @ApiProperty({
    description: '[IOS] 거래 id (PurchaseDetails.purchaseID)',
    required: false,
  })
  @ValidateIf(
    (dto: VerifySubscriptionRequestDto) =>
      dto.platform === SubscriptionPlatformEnum.IOS,
  )
  @IsString()
  @IsNotEmpty()
  readonly transactionId?: string;

  @ApiProperty({
    description:
      '[ANDROID] 구매 토큰 (PurchaseDetails.verificationData.serverVerificationData)',
    required: false,
  })
  @ValidateIf(
    (dto: VerifySubscriptionRequestDto) =>
      dto.platform === SubscriptionPlatformEnum.ANDROID,
  )
  @IsString()
  @IsNotEmpty()
  readonly purchaseToken?: string;
}
