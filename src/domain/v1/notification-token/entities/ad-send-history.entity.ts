import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Company } from '../../company/entities/company.entity';

export enum AdPaymentTypeEnum {
  /** 단체 코드 회원 (무료) - 더 이상 사용하지 않음, 기존 내역 호환용 */
  ORGANIZATION = 'ORGANIZATION',
  /** 알림(포인트) 차감 - 더 이상 사용하지 않음, 기존 내역 호환용 */
  POINT = 'POINT',
  /** 쿠폰 사용 */
  COUPON = 'COUPON',
  /** 단체 쿠폰 사용 */
  ORGANIZATION_COUPON = 'ORGANIZATION_COUPON',
}

@Entity({
  comment: '손님 불러오기(지역 할인 광고) 발송 내역',
})
export class AdSendHistory extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false, comment: '발송한 유저 id' })
  userId: number;

  @Column({ nullable: false, comment: '업체 id' })
  companyId: number;

  @Column({ nullable: false, comment: '할인 id' })
  discountId: number;

  @Column({ nullable: false, comment: '할인명 (발송 시점)' })
  discountName: string;

  @Column({ nullable: false, comment: '광고 방식 (radius/dong)' })
  adType: string;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: false,
    comment: '발송 대상 (반경/지역)',
  })
  targetLabel: string;

  @Column({ type: 'int', nullable: false, comment: '대상 수' })
  targetCount: number;

  @Column({ type: 'int', nullable: false, comment: '발송 성공 수' })
  successCount: number;

  @Column({
    type: 'enum',
    enum: AdPaymentTypeEnum,
    nullable: false,
    comment: '결제 방식',
  })
  paymentType: AdPaymentTypeEnum;

  @Index()
  @Column({ nullable: true, comment: '발송 시점의 소속 단체 id' })
  organizationId?: number;

  @Column({ nullable: true, comment: '사용한 단체 쿠폰 id' })
  organizationCouponId?: number;

  @ManyToOne(() => User, { createForeignKeyConstraints: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Company, { createForeignKeyConstraints: false })
  @JoinColumn({ name: 'companyId' })
  company: Company;
}
