import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { AdSendHistory } from '../../notification-token/entities/ad-send-history.entity';

@Entity({
  comment: '단체 쿠폰 사용 내역 (1회 사용당 1행)',
})
@Index(['organizationCouponId', 'userId'])
export class OrganizationCouponUse extends CustomBaseEntity {
  @Column({ nullable: false, comment: '단체 쿠폰 id' })
  organizationCouponId: number;

  @Index()
  @Column({ nullable: false, comment: '사용한 유저 id' })
  userId: number;

  @Column({ nullable: true, comment: '손님 불러오기 발송 내역 id' })
  adSendHistoryId?: number;

  @ManyToOne(() => User, { createForeignKeyConstraints: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => AdSendHistory, { createForeignKeyConstraints: false })
  @JoinColumn({ name: 'adSendHistoryId' })
  adSendHistory?: AdSendHistory;
}
