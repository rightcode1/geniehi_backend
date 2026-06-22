import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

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

  @Column({ type: 'boolean', nullable: false, default: false, comment: '전국 쿠폰 여부' })
  isNationwide: boolean;

  @Column({ type: 'timestamptz', nullable: false, comment: '시작일' })
  startAt: Date;

  @Column({ type: 'timestamptz', nullable: false, comment: '마감일' })
  endAt: Date;

  @Column({ type: 'timestamptz', nullable: true, comment: '사용일' })
  usedAt?: Date | null;
}
