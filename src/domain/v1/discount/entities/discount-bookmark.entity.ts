// src/modules/discount/entities/discount-bookmark.entity.ts
import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Discount } from './discount.entity';

@Entity({ comment: '할인 찜(즐겨찾기)' })
@Unique('UQ_discount_bookmark_user_discount', ['userId', 'discountId'])
export class DiscountBookmark extends CustomBaseEntity {
  @Column({ nullable: false, comment: '유저 고유키' })
  userId: number;

  @Column({ nullable: false, comment: '할인 고유키' })
  discountId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Discount)
  @JoinColumn({ name: 'discountId' })
  discount: Discount;
}
