import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Company } from '../../company/entities/company.entity';
import { DiscountImage } from './discount-image.entity';

@Entity({
  comment: '할인 정보',
})
export class Discount extends CustomBaseEntity {
  @Column({
    nullable: false,
    comment: '업체 고유키',
  })
  companyId: number;

  @Column({
    type: 'simple-array',
    nullable: false,
    comment: '1차 카테고리 리스트',
  })
  category1: string[];

  @Column({
    type: 'simple-array',
    nullable: false,
    comment: '2차 카테고리 리스트',
  })
  category2: string[];

  @Column({
    nullable: false,
    comment: '할인명',
  })
  name: string;

  @Column({
    nullable: false,
    comment: '할인 설명',
  })
  description: string;

  @Column({
    nullable: false,
    comment: '정가',
  })
  price: number;

  @Column({
    nullable: false,
    comment: '할인가',
  })
  discountPrice: number;

  @Column({
    nullable: false,
    comment: 'URL',
  })
  url: string;

  @ManyToOne(() => Company, (company) => company.discounts)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @OneToMany(() => DiscountImage, (image) => image.discount, { cascade: true })
  images: DiscountImage[];
}
