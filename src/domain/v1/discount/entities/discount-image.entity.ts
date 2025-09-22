import { CustomBaseFileEntity } from '../../../../shared/entity/custom-base-file.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Discount } from './discount.entity';

@Entity({
  comment: '할인 정보 이미지',
})
export class DiscountImage extends CustomBaseFileEntity {
  @Column({
    nullable: false,
    comment: '할인 정보 고유키',
  })
  discountId: number;

  @JoinColumn({ name: 'discountId' })
  @ManyToOne(() => Discount, (discount) => discount.images)
  discount: Discount;
}
