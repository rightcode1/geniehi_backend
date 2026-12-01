import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

/** 유저 기기 연락처의 번호 해시. 원래 번호는 저장하지 않는다. */
@Entity({ name: 'contact', comment: '연락처 해시' })
@Index(['userId', 'telHash'], { unique: true })
export class Contact extends CustomBaseEntity {
  @Column({ nullable: false, comment: '연락처 소유 유저' })
  userId: number;

  @Index()
  @Column({ nullable: false, length: 64, comment: '연락처 번호 SHA-256' })
  telHash: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
