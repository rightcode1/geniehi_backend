import { Column, Entity, Index } from 'typeorm';
import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';

export type NotificationInboxCategory = 'admin' | 'discount' | 'inquiry';

/**
 * 기기(FCM 토큰)별 알림함.
 * 푸시를 보낼 때 대상 토큰마다 한 건씩 저장하고, 앱의 알림 화면은 이 목록을 조회한다.
 * (앱이 꺼져 있어 푸시를 직접 처리하지 못해도 알림 목록에 남도록 하기 위함)
 */
@Entity({ comment: '알림함 (기기별 수신 알림)' })
@Index(['token', 'id'])
export class NotificationInbox extends CustomBaseEntity {
  @Column({ type: 'varchar', comment: 'FCM 토큰' })
  token: string;

  @Index()
  @Column({ type: 'int', nullable: true, comment: '발송 시점의 유저 고유키' })
  userId: number | null;

  @Column({
    type: 'varchar',
    length: 20,
    comment: 'admin | discount | inquiry',
  })
  category: NotificationInboxCategory;

  @Column({ type: 'varchar', length: 200, default: '', comment: '제목' })
  title: string;

  @Column({ type: 'varchar', length: 1000, default: '', comment: '내용' })
  body: string;

  @Column({ type: 'jsonb', nullable: true, comment: '푸시 data (화면 이동용)' })
  data: Record<string, string> | null;

  @Column({ type: 'timestamptz', nullable: true, comment: '읽은 시각' })
  readAt: Date | null;
}
