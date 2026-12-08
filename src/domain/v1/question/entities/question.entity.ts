import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';
import { QuestionCategoryEnum } from '../enum/question-category.enum';
import { QuestionScopeEnum } from '../enum/question-scope.enum';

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

  @Index()
  @Column({
    type: 'enum',
    enum: QuestionScopeEnum,
    nullable: false,
    default: QuestionScopeEnum.NETWORK,
    comment: '전달 대상 (지인망 / 동네)',
  })
  scope: QuestionScopeEnum;

  @Column({
    type: 'int',
    nullable: false,
    comment: '전달 범위 (1촌 / 2촌, 동네 질문은 0)',
  })
  degree: number;

  /* 동네 질문 위치 (질문할 때 질문자의 현재 위치) */
  @Column({
    type: 'double precision',
    nullable: true,
    comment: '동네 질문 위도',
  })
  latitude: number | null;

  @Column({
    type: 'double precision',
    nullable: true,
    comment: '동네 질문 경도',
  })
  longitude: number | null;

  @Column({
    type: 'varchar',
    nullable: true,
    comment: '동네 질문 위치 주소 (시도 시군구 동, 표시용)',
  })
  locationName: string | null;

  @Column({ type: 'int', nullable: true, comment: '동네 질문 반경 (km)' })
  radiusKm: number | null;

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

  @Column({
    type: 'int',
    nullable: false,
    default: 0,
    comment: '전달된 동네 사용자 수',
  })
  localCount: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;

  get recipientCount() {
    return this.firstDegreeCount + this.secondDegreeCount + this.localCount;
  }

  get isLocal() {
    return this.scope === QuestionScopeEnum.LOCAL;
  }

  isExpired(now = new Date()) {
    return this.expiresAt.getTime() <= now.getTime();
  }
}
