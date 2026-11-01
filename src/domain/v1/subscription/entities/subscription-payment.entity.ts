import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { SubscriptionPlatformEnum } from '../enum/subscription-platform.enum';
import { Subscription } from './subscription.entity';

/**
 * 회비(정기 구독) 결제 내역. 스토어 거래 1건(첫 결제/갱신)마다 1행.
 * 구독(subscription)은 구독 1건당 1행이라 월별 결제를 따로 남긴다.
 */
@Entity({
  comment: '회비(정기 구독) 결제 내역',
})
export class SubscriptionPayment extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false, comment: '구독 id' })
  subscriptionId: number;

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
    comment: '스토어 거래 id (IOS: transactionId / ANDROID: orderId)',
  })
  transactionId: string;

  @Column({ type: 'int', nullable: false, comment: '결제 금액 (원)' })
  amount: number;

  @Column({ type: 'timestamptz', nullable: false, comment: '결제(기록) 일시' })
  paidAt: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '이 결제로 이용 가능한 기간의 끝',
  })
  periodEndAt?: Date | null;

  @Column({ type: 'varchar', nullable: true, comment: '스토어 환경' })
  environment?: string | null;

  @Column({ type: 'timestamptz', nullable: true, comment: '환불일' })
  refundedAt?: Date | null;

  @Column({ type: 'varchar', nullable: true, comment: '환불 사유' })
  refundReason?: string | null;

  @ManyToOne(() => Subscription, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'subscriptionId' })
  subscription: Subscription;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}
