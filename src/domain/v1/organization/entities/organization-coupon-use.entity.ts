import { Column, Entity, Index } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';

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
}
