import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { User } from '../../user/entities/user.entity';

export enum NotificationTypeEnum {
  NEW_QUESTION = 'NEW_QUESTION',
  NEW_ANSWER = 'NEW_ANSWER',
  INQUIRY_REPLY = 'INQUIRY_REPLY',
  NOTICE = 'NOTICE',
}

/** 알림함 (홈 종 아이콘) */
@Entity({ name: 'notification', comment: '알림함' })
@Index(['userId', 'createdAt'])
export class Notification extends CustomBaseEntity {
  @Column({ nullable: false })
  userId: number;

  @Column({ type: 'enum', enum: NotificationTypeEnum, nullable: false })
  type: NotificationTypeEnum;

  @Column({ nullable: false })
  title: string;

  @Column({ type: 'text', nullable: false })
  body: string;

  @Column({ type: 'int', nullable: true })
  questionId: number | null;

  @Column({ type: 'int', nullable: true })
  inquiryId: number | null;

  @Column({ type: 'int', nullable: true })
  noticeId: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  readAt: Date | null;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;
}
