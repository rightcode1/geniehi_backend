import { Column, Entity } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';

@Entity({
  name: 'terms',
  comment: '이용약관',
})
export class Terms extends CustomBaseEntity {
  @Column({ type: 'text', nullable: false, comment: '이용약관 내용' })
  content: string;
}
