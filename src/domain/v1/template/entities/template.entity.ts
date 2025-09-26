import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { Column, Entity, ManyToMany, JoinTable } from 'typeorm';
import { Discount } from '../../discount/entities/discount.entity';

@Entity({ name: 'template', comment: '템플릿' })
export class Template extends CustomBaseEntity {
  @Column({ type: 'int', default: 0, nullable: false, comment: '우선순위' })
  priority: number;

  @Column({ type: 'varchar', length: 255, nullable: false, comment: '제목' })
  title: string;

  @Column({ type: 'varchar', length: 50, nullable: false, comment: '구분' })
  diff: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 6,
    nullable: false,
    comment: '위도',
  })
  latitude: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 6,
    nullable: false,
    comment: '경도',
  })
  longitude: number;

  @Column({ type: 'int', nullable: false, comment: '제한거리(m)' })
  distance: number;

  /** ✅ N:M — 템플릿 ↔ 할인 */
  @ManyToMany(() => Discount, (d) => d.templates, { eager: false })
  @JoinTable({
    name: 'template_discount', // 조인 테이블 이름
    joinColumn: { name: 'templateId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'discountId', referencedColumnName: 'id' },
  })
  discounts: Discount[];

  @Column({
    type: 'boolean',
    nullable: false,
    default: true,
    comment: '활성 여부',
  })
  active: boolean;
}
