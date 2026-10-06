import { Column, Entity, Index, OneToMany } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

@Entity({
  comment: '단체 (단체 코드 입력 시 구독 결제 없이 사업자 기능 이용)',
})
export class Organization extends CustomBaseEntity {
  @Column({ nullable: false, comment: '단체명' })
  name: string;

  @Index({ unique: true })
  @Column({ nullable: false, comment: '단체 코드' })
  code: string;

  @Column({
    type: 'int',
    nullable: false,
    comment: '계약 수 (등록 가능한 최대 사용자 수)',
  })
  contractCount: number;

  @OneToMany(() => User, (user) => user.organization)
  users: User[];
}
