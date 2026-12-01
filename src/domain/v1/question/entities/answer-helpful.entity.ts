import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Answer } from './answer.entity';

@Entity({ name: 'answer_helpful', comment: '답변 도움돼요' })
@Index(['answerId', 'userId'], { unique: true })
export class AnswerHelpful extends CustomBaseEntity {
  @Column({ nullable: false })
  answerId: number;

  @Index()
  @Column({ nullable: false })
  userId: number;

  @ManyToOne(() => Answer, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'answerId' })
  answer?: Answer;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
