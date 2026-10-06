import { ApiProperty } from '@nestjs/swagger';
import { SubscriptionPlatformEnum } from '../../enum/subscription-platform.enum';
import { SubscriptionStatusEnum } from '../../enum/subscription-status.enum';

export class SubscriptionResponseDto {
  @ApiProperty({ description: '구독 혜택 이용 가능 여부' })
  isActive: boolean;

  @ApiProperty({
    description: '구독 상태',
    enum: SubscriptionStatusEnum,
    required: false,
  })
  status?: SubscriptionStatusEnum;

  @ApiProperty({
    description: '결제 플랫폼',
    enum: SubscriptionPlatformEnum,
    required: false,
  })
  platform?: SubscriptionPlatformEnum;

  @ApiProperty({ description: '스토어 상품 id', required: false })
  productId?: string;

  @ApiProperty({ description: '만료(다음 결제) 일시', required: false })
  expiresAt?: Date;

  @ApiProperty({ description: '자동 갱신 여부', required: false })
  autoRenewing?: boolean;

  @ApiProperty({ description: '구독 시작 일시', required: false })
  startedAt?: Date;
}
