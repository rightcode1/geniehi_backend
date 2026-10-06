import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { SubscriptionPlatformEnum } from '../enum/subscription-platform.enum';
import { SubscriptionStatusEnum } from '../enum/subscription-status.enum';

@Entity({
  comment: '인앱 정기 구독',
})
export class Subscription extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false, comment: '유저 id' })
  userId: number;

  @Column({
    type: 'enum',
    enum: SubscriptionPlatformEnum,
    nullable: false,
    comment: '결제 플랫폼 (IOS/ANDROID)',
  })
  platform: SubscriptionPlatformEnum;

  @Column({ nullable: false, comment: '스토어 상품 id' })
  productId: string;

  @Index({ unique: true })
  @Column({
    nullable: false,
    comment:
      '스토어 구독 고유키 (IOS: originalTransactionId / ANDROID: purchaseToken)',
  })
  storeKey: string;

  @Column({
    nullable: true,
    comment: '최근 거래 id (IOS: transactionId / ANDROID: orderId)',
  })
  latestTransactionId?: string;

  @Column({
    type: 'enum',
    enum: SubscriptionStatusEnum,
    nullable: false,
    comment: '구독 상태',
  })
  status: SubscriptionStatusEnum;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '만료(다음 결제) 일시',
  })
  expiresAt?: Date;

  @Column({ nullable: false, default: false, comment: '자동 갱신 여부' })
  autoRenewing: boolean;

  @Column({ nullable: true, comment: '스토어 환경 (Production/Sandbox/Test)' })
  environment?: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}
