import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

@Entity({ name: 'inquiry', comment: '1:1 문의' })
export class Inquiry extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false })
  userId: number;

  @Column({ type: 'text', nullable: false, comment: '문의 내용' })
  content: string;

  @Column({
    type: 'jsonb',
    nullable: false,
    default: () => "'[]'",
    comment: '첨부 사진 URL',
  })
  imageUrls: string[];

  @Column({ type: 'text', nullable: true, comment: '답변 내용' })
  replyContent: string | null;

  @Column({ type: 'timestamptz', nullable: true, comment: '답변 일시' })
  repliedAt: Date | null;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
