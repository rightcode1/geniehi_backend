import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import {
  Column,
  Double,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Discount } from '../../discount/entities/discount.entity';
import { CompanyImage } from './company-image.entity';

@Entity({
  comment: '회사 정보',
})
export class Company extends CustomBaseEntity {
  @Column({
    nullable: false,
    comment: '유저 고유키',
  })
  userId: number;

  @Column({ nullable: false, comment: '카테고리명' })
  category: string;

  @Column({ nullable: false, comment: '업체명' })
  name: string;

  @Column({ nullable: false, comment: '업체 설명' })
  description: string;

  @Column({ nullable: false, comment: '업체 주소' })
  address: string;

  @Column({ nullable: false, comment: '업체 상세 주소' })
  addressDetail: string;

  @Column({ nullable: false, default: '', comment: '대표자명' })
  ownerName: string;

  @Column({ type: 'float', nullable: false, comment: '위도' })
  latitude: number;

  @Column({ type: 'float', nullable: false, comment: '경도' })
  longitude: number;

  @Column({ nullable: false, comment: '전화번호' })
  tel: string;

  @Column({
    type: 'boolean',
    default: false,
    nullable: false,
    comment: '활성화 여부',
  })
  active: boolean;

  @Column({ nullable: true, comment: '버튼 타입(RESERVE/INFO)' })
  actionButtonType?: string;

  @Column({ nullable: true, comment: '버튼 URL' })
  actionButtonUrl?: string;

  @ManyToOne(() => User, (user) => user.companies)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToMany(() => Discount, (discount) => discount.company, { cascade: true })
  discounts: Discount[];

  @OneToMany(() => CompanyImage, (image) => image.company, { cascade: true })
  images: CompanyImage[];
}
