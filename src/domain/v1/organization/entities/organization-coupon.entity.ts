import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Organization } from './organization.entity';

@Entity({
  comment: '단체 쿠폰 (단체 회원이 손님 불러오기 시 인당 사용 개수만큼 사용)',
})
export class OrganizationCoupon extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false, comment: '단체 id' })
  organizationId: number;

  @ManyToOne(() => Organization, { nullable: false })
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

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

  @Column({
    type: 'int',
    nullable: false,
    default: 1,
    comment: '인당 사용 개수',
  })
  perUserLimit: number;

  @Column({ type: 'timestamptz', nullable: false, comment: '시작일' })
  startAt: Date;

  @Column({ type: 'timestamptz', nullable: false, comment: '마감일' })
  endAt: Date;
}
