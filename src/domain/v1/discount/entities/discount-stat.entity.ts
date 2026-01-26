import { Column, Entity, Index, ManyToOne, JoinColumn } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Discount } from './discount.entity';

@Entity({ name: 'discount_stat', comment: '할인 노출/클릭 일별 통계' })
@Index(['discountId', 'date'], { unique: true })
export class DiscountStat extends CustomBaseEntity {
  @Column({ type: 'int', nullable: false, comment: '할인 고유키' })
  discountId: number;

  @ManyToOne(() => Discount, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'discountId' })
  discount: Discount;

  @Column({ type: 'date', nullable: false, comment: '집계일(YYYY-MM-DD)' })
  date: string;

  @Column({ type: 'int', nullable: false, default: 0, comment: '노출수' })
  impressionCount: number;

  @Column({ type: 'int', nullable: false, default: 0, comment: '클릭수' })
  clickCount: number;
}
