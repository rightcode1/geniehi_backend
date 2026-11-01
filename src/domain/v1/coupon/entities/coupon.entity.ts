import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Company } from '../../company/entities/company.entity';

@Entity({
  name: 'coupon',
  comment: '광고 반경 쿠폰',
})
export class Coupon extends CustomBaseEntity {
  @Column({ nullable: false, comment: '업체 고유키' })
  companyId: number;

  @ManyToOne(() => Company, { nullable: false })
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ nullable: false, comment: '쿠폰명' })
  name: string;

  @Column({ nullable: false, comment: '쿠폰 종류' })
  type: string;

  @Column({ type: 'int', nullable: true, comment: '반경 km' })
  distanceKm?: number | null;

  @Column({
    type: 'boolean',
    nullable: false,
    default: false,
    comment: '전국 쿠폰 여부',
  })
  isNationwide: boolean;

  @Column({ type: 'timestamptz', nullable: false, comment: '시작일' })
  startAt: Date;

  @Column({ type: 'timestamptz', nullable: false, comment: '마감일' })
  endAt: Date;

  @Column({ type: 'timestamptz', nullable: true, comment: '사용일' })
  usedAt?: Date | null;

  @Column({
    type: 'int',
    nullable: true,
    comment: '구매한 유저 id (관리자 발급이면 null)',
  })
  userId?: number | null;

  @Column({
    type: 'int',
    nullable: true,
    comment: '구매 금액 (관리자 발급이면 null)',
  })
  price?: number | null;

  @Column({ type: 'varchar', nullable: true, comment: '인앱 상품 id' })
  productId?: string | null;

  @Index({ unique: true, where: '"purchaseId" IS NOT NULL' })
  @Column({
    type: 'varchar',
    nullable: true,
    comment:
      '스토어 거래 id (IOS: transactionId / ANDROID: orderId). 중복 지급 방지',
  })
  purchaseId?: string | null;

  @Column({
    type: 'varchar',
    nullable: true,
    comment: '결제 플랫폼 (IOS/ANDROID)',
  })
  platform?: string | null;

  @Column({
    type: 'varchar',
    nullable: true,
    comment: '스토어 환경 (Production/Sandbox/Test)',
  })
  environment?: string | null;

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '환불일 (환불된 쿠폰은 사용할 수 없다)',
  })
  refundedAt?: Date | null;

  @Column({ type: 'varchar', nullable: true, comment: '환불 사유' })
  refundReason?: string | null;
}
