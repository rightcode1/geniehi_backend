import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity } from 'typeorm';

@Entity({
  comment: '포인트',
})
export class Point extends CustomBaseEntity {
  @Column({
    nullable: false,
    comment: '유저 id',
  })
  userId: number;

  @Column({ nullable: false, comment: '제목' })
  title: string;

  @Column({ nullable: false, comment: '하트 수' })
  heartCount: number;

  @Column({ nullable: true, comment: '결제 금액' })
  price: number;

  @Column({ nullable: true, comment: '상태' })
  status: string;
}
