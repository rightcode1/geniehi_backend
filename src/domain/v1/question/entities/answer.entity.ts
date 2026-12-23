import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Question } from './question.entity';

@Entity({ name: 'answer', comment: '답변' })
@Index(['questionId', 'userId'], { unique: true })
export class Answer extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false })
  questionId: number;

  @Index()
  @Column({ nullable: false, comment: '답변자' })
  userId: number;

  @Column({ type: 'text', nullable: false, comment: '내용' })
  content: string;

  @Column({
    type: 'jsonb',
    nullable: false,
    default: () => "'[]'",
    comment: '첨부 사진 URL',
  })
  imageUrls: string[];

  @Column({
    type: 'int',
    nullable: false,
    comment: '질문자 기준 답변자 촌수 (1/2, 동네 사용자는 0)',
  })
  degree: number;

  @Column({ nullable: false, default: false, comment: '질문자 읽음 여부' })
  isReadByAsker: boolean;

  @Column({ type: 'int', nullable: false, default: 0, comment: '도움돼요 수' })
  helpfulCount: number;

  @ManyToOne(() => Question, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'questionId' })
  question?: Question;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
