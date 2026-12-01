import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { QuestionCategoryEnum } from '../enum/question-category.enum';

@Entity({ name: 'question', comment: '질문' })
export class Question extends CustomBaseEntity {
  @Index()
  @Column({ nullable: false, comment: '질문자' })
  userId: number;

  @Index()
  @Column({
    type: 'enum',
    enum: QuestionCategoryEnum,
    nullable: false,
    comment: '카테고리',
  })
  category: QuestionCategoryEnum;

  @Column({ type: 'text', nullable: false, comment: '내용' })
  content: string;

  @Column({
    type: 'jsonb',
    nullable: false,
    default: () => "'[]'",
    comment: '첨부 사진 URL',
  })
  imageUrls: string[];

  @Column({ type: 'int', nullable: false, comment: '전달 범위 (1촌 / 2촌)' })
  degree: number;

  @Index()
  @Column({ type: 'timestamptz', nullable: false, comment: '답변 마감 일시' })
  expiresAt: Date;

  @Column({ type: 'int', nullable: false, default: 0, comment: '조회수' })
  viewCount: number;

  @Column({ type: 'int', nullable: false, default: 0, comment: '답변 수' })
  answerCount: number;

  @Column({
    type: 'int',
    nullable: false,
    default: 0,
    comment: '전달된 1촌 수',
  })
  firstDegreeCount: number;

  @Column({
    type: 'int',
    nullable: false,
    default: 0,
    comment: '전달된 2촌 수',
  })
  secondDegreeCount: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;

  get recipientCount() {
    return this.firstDegreeCount + this.secondDegreeCount;
  }

  isExpired(now = new Date()) {
    return this.expiresAt.getTime() <= now.getTime();
  }
}
