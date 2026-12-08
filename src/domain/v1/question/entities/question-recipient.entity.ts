import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { Question } from './question.entity';

/** 질문을 전달받은 사람. 이 행이 있어야 답변할 수 있다. */
@Entity({ name: 'question_recipient', comment: '질문 수신자' })
@Index(['questionId', 'userId'], { unique: true })
export class QuestionRecipient extends CustomBaseEntity {
  @Column({ nullable: false })
  questionId: number;

  @Index()
  @Column({ nullable: false, comment: '받은 유저' })
  userId: number;

  @Column({
    type: 'int',
    nullable: false,
    comment: '질문자 기준 촌수 (1/2, 동네 사용자는 0)',
  })
  degree: number;

  @ManyToOne(() => Question, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'questionId' })
  question?: Question;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
