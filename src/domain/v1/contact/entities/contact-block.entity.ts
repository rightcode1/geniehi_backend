import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

/** 연락처 차단. 차단한 번호의 사용자와는 질문을 주고받지 않는다. (양방향) */
@Entity({ name: 'contact_block', comment: '연락처 차단' })
@Index(['userId', 'telHash'], { unique: true })
export class ContactBlock extends CustomBaseEntity {
  @Column({ nullable: false, comment: '차단한 유저' })
  userId: number;

  @Index()
  @Column({ nullable: false, length: 64, comment: '차단한 번호 SHA-256' })
  telHash: string;

  @Column({ nullable: false, comment: '표시용 이름 (기기 연락처 기준)' })
  name: string;

  @Column({ nullable: false, comment: '표시용 가린 번호' })
  maskedTel: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
